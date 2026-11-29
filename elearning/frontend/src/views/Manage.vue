<script setup>
import { ref, reactive, onMounted } from 'vue';
import api, { errMsg } from '../api.js';
import { spine } from '../spine.js';
import Icon from '../components/Icon.vue';
import Ornament from '../components/Ornament.vue';

const courses = ref([]);
const error = ref('');
const loading = ref(true);
const saving = ref(false);
const form = reactive({ title: '', description: '' });

async function load() {
  try {
    courses.value = (await api.get('/courses/mine')).data;
  } catch (e) {
    error.value = errMsg(e);
  } finally {
    loading.value = false;
  }
}

async function create() {
  error.value = '';
  saving.value = true;
  try {
    await api.post('/courses', { title: form.title, description: form.description });
    form.title = '';
    form.description = '';
    await load();
  } catch (e) {
    error.value = errMsg(e);
  } finally {
    saving.value = false;
  }
}

async function remove(c) {
  if (!confirm(`ลบคอร์ส "${c.title}" พร้อมบทเรียนและไฟล์ทั้งหมด?`)) return;
  try {
    await api.delete(`/courses/${c.id}`);
    await load();
  } catch (e) {
    error.value = errMsg(e);
  }
}

onMounted(load);
</script>

<template>
  <p class="eyebrow">Teacher Studio</p>
  <h1 class="mb-5 mt-1 text-3xl text-pine">จัดการคอร์ส</h1>
  <Ornament class="mb-7" />
  <p v-if="error" class="alert mb-4">{{ error }}</p>

  <div class="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
    <form class="card overflow-hidden" @submit.prevent="create">
      <div class="band"><span class="badge-round"><Icon name="plus" :size="16" /></span><h2 class="text-lg">สร้างคอร์สใหม่</h2></div>
      <div class="space-y-4 p-5">
        <div>
          <label class="label" for="title">ชื่อคอร์ส</label>
          <input id="title" v-model="form.title" class="input" required maxlength="200" />
        </div>
        <div>
          <label class="label" for="desc">คำอธิบาย</label>
          <textarea id="desc" v-model="form.description" rows="4" class="input"></textarea>
        </div>
        <button class="btn btn-chalk w-full" :disabled="saving">{{ saving ? 'กำลังสร้าง...' : 'สร้างคอร์ส' }}</button>
      </div>
    </form>

    <div>
      <p v-if="loading" class="text-mute">กำลังโหลด...</p>
      <div v-else-if="!courses.length" class="rounded-2xl border border-dashed border-gold-deep/50 bg-cream/70 p-8 text-center text-mute">ยังไม่มีคอร์ส สร้างคอร์สแรกได้จากแบบฟอร์มด้านข้าง</div>
      <ul v-else class="space-y-4">
        <li v-for="c in courses" :key="c.id" class="card flex flex-wrap items-center gap-3 overflow-hidden !py-0 pr-4">
          <span class="-my-px self-stretch" :style="{ background: spine(c.id), width: '6px' }"></span>
          <div class="min-w-0 flex-1 py-4">
            <h2 class="text-lg text-pine">{{ c.title }}</h2>
            <p class="mt-1 flex flex-wrap gap-2 text-sm text-mute"><span class="pill"><Icon name="book" :size="12" />{{ c.lesson_count }} บทเรียน</span><span class="pill-soft"><Icon name="users" :size="12" />ผู้เรียน {{ c.student_count }} คน</span></p>
          </div>
          <div class="flex flex-wrap items-center gap-2 py-3">
            <RouterLink :to="`/manage/${c.id}`" class="btn btn-sm">จัดการบทเรียน</RouterLink>
            <RouterLink :to="`/courses/${c.id}`" class="btn btn-ghost btn-sm">ดูหน้าคอร์ส</RouterLink>
            <button class="btn btn-danger btn-sm" @click="remove(c)"><Icon name="trash" :size="14" />ลบ</button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
