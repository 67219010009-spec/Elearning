<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import api, { errMsg } from '../api.js';
import Icon from '../components/Icon.vue';
import Ornament from '../components/Ornament.vue';
import LineChart from '../components/charts/LineChart.vue';
import BarChart from '../components/charts/BarChart.vue';
import HBarChart from '../components/charts/HBarChart.vue';
import DonutChart from '../components/charts/DonutChart.vue';
import { CHART_COLORS as C, fmtNum } from '../components/charts/utils.js';

const stats = ref(null); const users = ref([]); const loading = ref(true);
const error = ref(''); const updating = ref(null);

// ---- สถิติรายวัน (กราฟ) ----
const ranges = [{ d: 7, label: '7 วัน' }, { d: 14, label: '14 วัน' }, { d: 30, label: '30 วัน' }, { d: 90, label: '90 วัน' }];
const range = ref(30);
const analytics = ref(null);
const chartLoading = ref(false);

async function loadAnalytics() {
  chartLoading.value = true;
  try { analytics.value = (await api.get('/admin/analytics', { params: { days: range.value } })).data; }
  catch (e) { error.value = errMsg(e); }
  finally { chartLoading.value = false; }
}

async function load() {
  error.value = ''; loading.value = true;
  try {
    const [overview, userList] = await Promise.all([api.get('/admin/overview'), api.get('/admin/users')]);
    stats.value = overview.data; users.value = userList.data;
  } catch (e) { error.value = errMsg(e); } finally { loading.value = false; }
  loadAnalytics();
}
async function setRole(user, role) {
  if (user.role === role) return;
  updating.value = user.id; error.value = '';
  try {
    const { data } = await api.patch(`/admin/users/${user.id}/role`, { role });
    Object.assign(user, data);
    const { data: ov } = await api.get('/admin/overview'); stats.value = ov;
  } catch (e) { error.value = errMsg(e); } finally { updating.value = null; }
}
watch(range, loadAnalytics);
onMounted(load);

// ---- ค่าที่คำนวณสำหรับกราฟ ----
const daily = computed(() => analytics.value?.daily || []);
const labels = computed(() => daily.value.map((r) => r.date));
const col = (k) => daily.value.map((r) => r[k]);
const sum = (k) => col(k).reduce((a, b) => a + b, 0);
const noTraffic = computed(() => daily.value.length > 0 && sum('views') === 0);
const noActivity = computed(() => daily.value.length > 0 && sum('enrollments') + sum('signups') === 0);

const trafficSeries = computed(() => [
  { name: 'ยอดเข้าชม', color: C.gold, values: col('views'), area: true },
  { name: 'ผู้เข้าชมไม่ซ้ำ', color: C.pine, values: col('visitors') },
]);
const activitySeries = computed(() => [
  { name: 'ลงทะเบียนเรียน', color: C.pine, values: col('enrollments') },
  { name: 'สมาชิกใหม่', color: C.gold, values: col('signups') },
]);
const roleSegments = computed(() => {
  const u = stats.value?.users; if (!u) return [];
  return [
    { label: 'นักเรียน', value: u.students, color: C.pine },
    { label: 'ผู้สอน', value: u.instructors, color: C.gold },
    { label: 'ผู้ดูแลระบบ', value: Math.max(0, u.total - u.students - u.instructors), color: C.seal },
  ].filter((s) => s.value > 0);
});
const popularItems = computed(() => (analytics.value?.courses || []).map((c) => ({ label: c.title, values: [c.students, c.views] })));
const completionItems = computed(() => (analytics.value?.courses || []).filter((c) => c.students && c.lessons).map((c) => ({ label: c.title, values: [c.completion] })));
const popularSeries = [{ name: 'ผู้เรียน', color: C.pine }, { name: 'ยอดเข้าชม', color: C.gold }];
const completionSeries = [{ name: 'เรียนจบ', color: C.teal }];

const avgVisitors = computed(() => (daily.value.length ? Math.round(sum('visitors') / daily.value.length) : 0));
const viewsShare = computed(() => (stats.value?.pageViews ? Math.round((stats.value.courseViews / stats.value.pageViews) * 100) : 0));

const kpis = computed(() => {
  const s = stats.value; if (!s) return [];
  const p = `ใน ${range.value} วันล่าสุด`;
  return [
    { icon: 'eye', label: 'ผู้เข้าชมไม่ซ้ำ', value: fmtNum(s.uniqueVisitors), sub: `เฉลี่ย ${fmtNum(avgVisitors.value)} คน/วัน` },
    { icon: 'trend', label: 'ยอดเข้าชมหน้าเว็บ', value: fmtNum(s.pageViews), sub: `+${fmtNum(sum('views'))} ${p}` },
    { icon: 'book', label: 'เข้าชมหน้าคอร์ส', value: fmtNum(s.courseViews), sub: `${viewsShare.value}% ของยอดเข้าชมทั้งหมด` },
    { icon: 'cap', label: 'ผู้ลงทะเบียนเรียนรวม', value: fmtNum(s.enrollments), sub: `+${fmtNum(sum('enrollments'))} ${p}` },
    { icon: 'users', label: 'สมาชิกทั้งหมด', value: fmtNum(s.users.total), sub: `+${fmtNum(sum('signups'))} ${p}` },
    { icon: 'user', label: 'นักเรียน', value: fmtNum(s.users.students), sub: '' },
    { icon: 'shield', label: 'ผู้สอน', value: fmtNum(s.users.instructors), sub: '' },
    { icon: 'layers', label: 'คอร์ส / บทเรียน', value: `${fmtNum(s.courses)} / ${fmtNum(s.lessons)}`, sub: '' },
  ];
});
</script>

<template>
  <div class="mb-5 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p class="eyebrow">Admin Dashboard</p>
      <h1 class="mt-1 text-3xl text-pine">ศูนย์ควบคุมระบบ</h1>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <div class="seg" role="group" aria-label="ช่วงเวลาของกราฟ">
        <button v-for="r in ranges" :key="r.d" type="button" :aria-pressed="range === r.d" @click="range = r.d">{{ r.label }}</button>
      </div>
      <button class="btn btn-ghost" @click="load"><Icon name="refresh" :size="16" :class="{ 'animate-spin': loading || chartLoading }" />รีเฟรชข้อมูล</button>
    </div>
  </div>
  <Ornament class="mb-6" />

  <p v-if="error" class="alert mb-4" role="alert">{{ error }}</p>
  <p v-if="loading" class="text-mute">กำลังโหลดข้อมูล...</p>

  <template v-else-if="stats">
    <!-- ตัวเลขสรุป -->
    <section class="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="ตัวเลขสรุป">
      <article v-for="k in kpis" :key="k.label" class="card flex items-start gap-3.5 p-4">
        <span class="badge-round !h-11 !w-11"><Icon :name="k.icon" :size="19" /></span>
        <div class="min-w-0">
          <p class="text-sm text-mute">{{ k.label }}</p>
          <p class="mt-0.5 font-brand text-[1.65rem] font-semibold leading-tight text-pine">{{ k.value }}</p>
          <p v-if="k.sub" class="mt-0.5 text-xs text-gold-deep">{{ k.sub }}</p>
        </div>
      </article>
    </section>

    <div class="grid gap-6 lg:grid-cols-2" :class="{ 'opacity-60 transition-opacity': chartLoading }">
      <!-- 1. เข้าชมรายวัน -->
      <section class="card overflow-hidden lg:col-span-2">
        <div class="band">
          <span class="badge-round"><Icon name="trend" :size="16" /></span>
          <div><h2 class="text-lg leading-tight">การเข้าชมรายวัน</h2><p class="font-brand text-[10px] tracking-[.2em] text-gold/70">TRAFFIC · {{ range }} DAYS</p></div>
        </div>
        <div class="p-5">
          <ul class="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
            <li v-for="s in trafficSeries" :key="s.name" class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-full" :style="{ background: s.color }"></i>{{ s.name }} <b class="text-pine">{{ fmtNum(s.values.reduce((a, b) => a + b, 0)) }}</b></li>
          </ul>
          <LineChart v-if="daily.length" :labels="labels" :series="trafficSeries" :height="270" :summary="`กราฟเส้นยอดเข้าชมและผู้เข้าชมไม่ซ้ำรายวัน ${range} วันล่าสุด`" />
          <p v-if="noTraffic" class="mt-2 text-center text-sm text-mute">ยังไม่มีการเข้าชมในช่วงนี้</p>
        </div>
      </section>

      <!-- 2. ลงทะเบียน + สมาชิกใหม่ -->
      <section class="card overflow-hidden">
        <div class="band">
          <span class="badge-round"><Icon name="cap" :size="16" /></span>
          <div><h2 class="text-lg leading-tight">ลงทะเบียนเรียนและสมาชิกใหม่</h2><p class="font-brand text-[10px] tracking-[.2em] text-gold/70">ENROLLMENTS · SIGN-UPS</p></div>
        </div>
        <div class="p-5">
          <ul class="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
            <li v-for="s in activitySeries" :key="s.name" class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-full" :style="{ background: s.color }"></i>{{ s.name }} <b class="text-pine">{{ fmtNum(s.values.reduce((a, b) => a + b, 0)) }}</b></li>
          </ul>
          <BarChart v-if="daily.length" :labels="labels" :series="activitySeries" :height="230" :summary="`กราฟแท่งการลงทะเบียนเรียนและสมาชิกใหม่รายวัน ${range} วันล่าสุด`" />
          <p v-if="noActivity" class="mt-2 text-center text-sm text-mute">ยังไม่มีการลงทะเบียนหรือสมาชิกใหม่ในช่วงนี้</p>
        </div>
      </section>

      <!-- 3. คอร์สยอดนิยม -->
      <section class="card overflow-hidden">
        <div class="band">
          <span class="badge-round"><Icon name="book" :size="16" /></span>
          <div><h2 class="text-lg leading-tight">คอร์สที่มีผู้เรียนมาก</h2><p class="font-brand text-[10px] tracking-[.2em] text-gold/70">POPULAR COURSES</p></div>
        </div>
        <div class="p-5">
          <ul class="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
            <li v-for="s in popularSeries" :key="s.name" class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-full" :style="{ background: s.color }"></i>{{ s.name }}</li>
          </ul>
          <p v-if="!popularItems.length" class="py-6 text-center text-sm text-mute">ยังไม่มีคอร์ส</p>
          <HBarChart v-else :items="popularItems" :series="popularSeries" />
        </div>
      </section>

      <!-- 4. สัดส่วนผู้ใช้ -->
      <section class="card overflow-hidden">
        <div class="band">
          <span class="badge-round"><Icon name="users" :size="16" /></span>
          <div><h2 class="text-lg leading-tight">สัดส่วนผู้ใช้งานตามสิทธิ์</h2><p class="font-brand text-[10px] tracking-[.2em] text-gold/70">MEMBERS BY ROLE</p></div>
        </div>
        <div class="p-6"><DonutChart :segments="roleSegments" center-label="สมาชิก" /></div>
      </section>

      <!-- 5. อัตราเรียนจบ -->
      <section class="card overflow-hidden">
        <div class="band">
          <span class="badge-round"><Icon name="check" :size="16" /></span>
          <div><h2 class="text-lg leading-tight">อัตราเรียนจบรายคอร์ส</h2><p class="font-brand text-[10px] tracking-[.2em] text-gold/70">COMPLETION RATE</p></div>
        </div>
        <div class="p-5">
          <p v-if="!completionItems.length" class="py-6 text-center text-sm text-mute">ยังไม่มีผู้ลงทะเบียนในคอร์สที่มีบทเรียน</p>
          <template v-else>
            <HBarChart :items="completionItems" :series="completionSeries" suffix="%" :max="100" />
            <p class="mt-4 text-xs text-mute">คำนวณจากบทที่ผู้เรียนทำเครื่องหมายว่าจบ ÷ (ผู้เรียน × จำนวนบท)</p>
          </template>
        </div>
      </section>
    </div>

    <!-- จัดการผู้ใช้ -->
    <section class="card mt-6 overflow-hidden">
      <div class="band">
        <span class="badge-round"><Icon name="shield" :size="16" /></span>
        <div><h2 class="text-lg leading-tight">จัดการผู้ใช้งาน</h2><p class="font-brand text-[10px] tracking-[.2em] text-gold/70">USER MANAGEMENT</p></div>
        <p class="ml-auto hidden text-xs text-gold-pale/80 sm:block">กำหนดสิทธิ์ผู้สอนให้บัญชีที่ได้รับอนุมัติ</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-line bg-sand/50 text-xs text-mute">
              <th class="px-5 py-3 font-medium">ชื่อ</th><th class="px-3 py-3 font-medium">Username</th><th class="px-3 py-3 font-medium">สมัครเมื่อ</th><th class="px-3 py-3 font-medium">ลงทะเบียน</th><th class="px-5 py-3 font-medium">สิทธิ์</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in users" :key="u.id" class="border-b border-line last:border-0 hover:bg-sand/30">
              <td class="px-5 py-3"><span class="flex items-center gap-3"><span class="badge-round !h-8 !w-8 !text-xs">{{ (u.name || '?').trim().charAt(0).toUpperCase() }}</span>{{ u.name }}</span></td>
              <td class="px-3 py-3 text-mute">{{ u.username }}</td>
              <td class="px-3 py-3">{{ new Date(u.created_at).toLocaleDateString('th-TH') }}</td>
              <td class="px-3 py-3">{{ u.enrolled_count }}</td>
              <td class="px-5 py-3">
                <span v-if="u.role === 'admin'" class="pill">ADMIN</span>
                <select v-else class="input max-w-36 py-1.5" :value="u.role" :disabled="updating === u.id" :aria-label="`สิทธิ์ของ ${u.name}`" @change="setRole(u, $event.target.value)">
                  <option value="student">นักเรียน</option><option value="instructor">ผู้สอน</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </template>
</template>
