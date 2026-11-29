<script setup>
import { computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from './stores/auth.js';
import { trackView } from './analytics.js';
import Icon from './components/Icon.vue';
import LogoGold from './assets/img/logo-brush-gold.png';
import WordmarkGold from './assets/img/wordmark-gold.png';
import Background from './assets/img/bg-ink.webp';

const auth = useAuth(); const router = useRouter(); const route = useRoute();
function logout() { auth.logout(); router.push('/login'); }
watch(() => route.fullPath, () => {
  const courseId = route.path.match(/^\/courses\/(\d+)/)?.[1];
  trackView(courseId || null);
}, { immediate: true });

const currentYear = new Date().getFullYear();
const isAuthPage = computed(() => !!route.meta.guest);   // หน้าเข้าสู่ระบบ/สมัครสมาชิก ใช้เลย์เอาต์เต็มจอ
const isHome = computed(() => route.path === '/');       // หน้าแรกใช้หัวเว็บแบบใหญ่

const roleLabel = computed(() => {
  if (!auth.isLoggedIn) return 'ผู้เยี่ยมชม';
  return { admin: 'ADMIN · ผู้ดูแลระบบ', instructor: 'ผู้สอน', student: 'นักเรียน' }[auth.user.role] || 'สมาชิก';
});
const notice = computed(() => {
  if (!auth.isLoggedIn) return { lead: 'ยินดีต้อนรับ', text: 'สมัครสมาชิกฟรี แล้วลงทะเบียนเรียนได้ทันที ความคืบหน้าทุกบทถูกบันทึกให้อัตโนมัติ', link: '/register', cta: 'สมัครสมาชิก' };
  if (auth.isAdmin) return { lead: 'โหมดผู้ดูแลระบบ', text: 'ดูสถิติการเข้าชม การลงทะเบียน และกำหนดสิทธิ์ผู้สอนได้ที่ Admin Dashboard', link: '/admin', cta: 'เปิดแดชบอร์ด' };
  if (auth.isTeacher) return { lead: 'พื้นที่ผู้สอน', text: 'สร้างคอร์สและอัปโหลดวิดีโอ เอกสาร หรือบทเรียนข้อความได้ที่ “จัดการคอร์ส”', link: '/manage', cta: 'จัดการคอร์ส' };
  return { lead: 'เรียนตามจังหวะของคุณ', text: 'ทำเครื่องหมาย “เรียนจบ” ในแต่ละบท แล้วดูความคืบหน้าได้ที่ “คอร์สของฉัน”', link: '/my-courses', cta: 'คอร์สของฉัน' };
});

const pageBg = computed(() => ({
  backgroundImage: `linear-gradient(rgba(246,239,220,.80), rgba(246,239,220,.90)), url(${Background})`,
}));
const authBg = computed(() => ({
  backgroundImage: `linear-gradient(rgba(246,239,220,.30), rgba(246,239,220,.55)), url(${Background})`,
}));
</script>

<template>
  <!-- ===== หน้าเข้าสู่ระบบ / สมัครสมาชิก ===== -->
  <div v-if="isAuthPage" :style="authBg" class="relative flex min-h-screen flex-col items-center justify-center bg-cover bg-center bg-no-repeat px-4 py-10">
    <RouterLink to="/" class="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-xl border border-pine/20 bg-cream/80 px-3 py-1.5 text-sm text-pine backdrop-blur hover:bg-cream sm:left-8 sm:top-6">
      <Icon name="back" :size="16" /> กลับหน้าแรก
    </RouterLink>
    <RouterView />
    <p class="mt-8 text-xs text-pine/70">© {{ currentYear }} ZhuXue E-Learning</p>
  </div>

  <!-- ===== หน้าอื่น ๆ ===== -->
  <div v-else :style="pageBg" class="flex min-h-screen flex-col bg-cover bg-fixed bg-center bg-no-repeat">
    <header class="relative overflow-hidden border-b-2 border-gold/80 bg-gradient-to-br from-pine-dark via-pine to-pine-dark text-gold-pale">
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_130%_at_12%_0%,rgba(46,118,86,.55),transparent_62%)]"></div>
      <div class="pointer-events-none absolute inset-0 opacity-[.07]" style="background-image: radial-gradient(#F3D36B 1px, transparent 1px); background-size: 22px 22px"></div>

      <div class="relative mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-4" :class="isHome ? 'py-5' : 'py-3'">
        <RouterLink to="/" class="flex items-center gap-4" aria-label="ZhuXue หน้าแรก">
          <img :src="LogoGold" alt="" :class="isHome ? 'h-[88px] w-[88px]' : 'h-11 w-11'" class="shrink-0 drop-shadow-[0_4px_14px_rgba(243,211,107,.25)]" />
          <div v-if="isHome">
            <p class="font-brand text-[11px] font-semibold tracking-[.22em] text-gold/80">ZHUXUE Learning</p>
            <p class="font-brand text-[1.75rem] font-semibold leading-[1.1] tracking-[.1em] text-gold-light sm:text-[2.2rem]">ZHUXUE<br />E-LEARNING</p>
            <p class="mt-1.5 text-sm text-gold-pale/85">ห้องเรียนออนไลน์ · เรียนรู้ได้ทุกที่ ทุกเวลา</p>
          </div>
          <div v-else class="leading-tight">
            <p class="font-brand text-xl font-semibold tracking-[.14em] text-gold-light">ZHUXUE</p>
            <p class="text-[11px] text-gold-pale/80">ห้องเรียนออนไลน์</p>
          </div>
        </RouterLink>

        <div class="ml-auto flex flex-col items-end gap-3">
          <span v-if="isHome" class="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-pine-dark/60 px-3.5 py-1 text-xs text-gold-pale">
            <i class="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse"></i>
            <span class="font-brand font-semibold tracking-widest text-gold/80">ONLINE</span>
            <span>{{ roleLabel }}</span>
          </span>
          <nav class="flex flex-wrap items-center justify-end gap-2" aria-label="เมนูหลัก">
            <RouterLink to="/" class="nav-pill" exact-active-class="router-link-active"><Icon name="book" :size="16" />คอร์สทั้งหมด</RouterLink>
            <RouterLink v-if="auth.isLoggedIn" to="/my-courses" class="nav-pill"><Icon name="cap" :size="16" />คอร์สของฉัน</RouterLink>
            <RouterLink v-if="auth.isTeacher" to="/manage" class="nav-pill"><Icon name="layers" :size="16" />จัดการคอร์ส</RouterLink>
            <RouterLink v-if="auth.isAdmin" to="/admin" class="nav-pill"><Icon name="chart" :size="16" />Admin Dashboard</RouterLink>
            <template v-if="auth.isLoggedIn">
              <span class="nav-pill cursor-default hover:border-gold/25 hover:bg-white/5"><Icon name="user" :size="16" />{{ auth.user.name }}</span>
              <button class="nav-pill" @click="logout"><Icon name="logout" :size="16" />ออกจากระบบ</button>
            </template>
            <template v-else>
              <RouterLink to="/login" class="nav-pill"><Icon name="login" :size="16" />เข้าสู่ระบบ</RouterLink>
              <RouterLink to="/register" class="btn btn-chalk !py-1.5 text-[13px]"><Icon name="plus" :size="16" />สมัครสมาชิก</RouterLink>
            </template>
          </nav>
        </div>
      </div>
    </header>

    <!-- แถบประกาศสีครีม -->
    <div class="border-b border-gold/40 bg-gradient-to-r from-gold-pale via-[#F8EDCB] to-gold-pale">
      <div class="mx-auto flex max-w-6xl items-center gap-2.5 px-4 py-2.5 text-sm text-pine-dark">
        <Icon name="users" :size="17" class="text-gold-deep" />
        <p class="min-w-0 flex-1"><b>{{ notice.lead }}:</b> <span class="text-pine-dark/90">{{ notice.text }}</span></p>
        <RouterLink v-if="route.path !== notice.link" :to="notice.link" class="shrink-0 font-semibold underline decoration-gold-deep/60 underline-offset-4 hover:decoration-pine">{{ notice.cta }}</RouterLink>
      </div>
    </div>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8"><RouterView /></main>

    <footer class="mt-8 border-t-2 border-gold/70 bg-gradient-to-br from-pine-dark to-pine text-gold-pale">
      <div class="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-5 sm:flex-row sm:justify-between">
        <img :src="WordmarkGold" class="h-[52px] object-contain" alt="ZhuXue E-Learning" />
        <div class="text-center">
          <p class="text-sm">นายภูวดล พุทธาทอง</p>
          <p class="mt-1 text-xs text-gold-pale/60">ผู้พัฒนาเว็บไซต์</p>
        </div>
        <div class="text-center">
          <p class="text-sm">นายสิริราช ธรรมโกศล</p>
          <p class="mt-1 text-xs text-gold-pale/60">ผู้จัดการเรียนการสอน</p>
        </div>
        <div class="text-center text-xs text-gold-pale/55">
          © {{ currentYear }} All Rights Reserved.
          <p>ZhuXue E-Learning</p>
        </div>
      </div>
    </footer>
  </div>
</template>
