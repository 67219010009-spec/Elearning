<script setup>
import { ref, onMounted } from 'vue';
import api, { errMsg } from '../api.js';
import CourseCard from '../components/CourseCard.vue';
import Ornament from '../components/Ornament.vue';

const courses = ref([]);
const error = ref('');
const loading = ref(true);

onMounted(async () => {
  try {
    courses.value = (await api.get('/courses/enrolled')).data;
  } catch (e) {
    error.value = errMsg(e);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <p class="eyebrow">My Learning</p>
  <h1 class="mb-5 mt-1 text-3xl text-pine">คอร์สของฉัน</h1>
  <Ornament class="mb-7" />
  <p v-if="error" class="alert">{{ error }}</p>
  <p v-else-if="loading" class="text-mute">กำลังโหลด...</p>
  <div v-else-if="!courses.length" class="rounded-2xl border border-dashed border-gold-deep/50 bg-cream/70 p-8 text-center text-mute">
    คุณยังไม่ได้ลงทะเบียนคอร์สไหนเลย
    <RouterLink to="/" class="font-semibold text-pine underline decoration-gold-deep underline-offset-4">ดูคอร์สทั้งหมด</RouterLink>
  </div>
  <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <CourseCard v-for="c in courses" :key="c.id" :course="c" progress />
  </div>
</template>
