<script setup>
import { ref, computed, onMounted } from 'vue';
import api, { errMsg } from '../api.js';
import CourseCard from '../components/CourseCard.vue';
import Ornament from '../components/Ornament.vue';
import Icon from '../components/Icon.vue';

const courses = ref([]);
const q = ref('');
const error = ref('');
const loading = ref(true);

const filtered = computed(() => {
  const k = q.value.trim().toLowerCase();
  return courses.value.filter((c) => (c.title + ' ' + c.description).toLowerCase().includes(k));
});

onMounted(async () => {
  try {
    courses.value = (await api.get('/courses')).data;
  } catch (e) {
    error.value = errMsg(e);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <section class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">Course Library</p>
        <h1 class="mt-1 text-3xl text-pine">เลือกคอร์สที่อยากเรียน</h1>
      </div>
      <p v-if="!loading && courses.length" class="text-sm text-mute">{{ courses.length }} คอร์สในห้องเรียน</p>
    </section>

    <div class="relative mb-6 max-w-md">
      <Icon name="search" :size="18" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-deep" />
      <input v-model="q" class="input pl-11 shadow-card" placeholder="ค้นหาชื่อคอร์สหรือคำอธิบาย" aria-label="ค้นหาคอร์ส" />
    </div>
    <Ornament class="mb-7" />

    <p v-if="error" class="alert">{{ error }}</p>
    <p v-else-if="loading" class="text-mute">กำลังโหลดคอร์ส...</p>
    <div v-else-if="!courses.length" class="rounded-2xl border border-dashed border-gold-deep/50 bg-cream/70 p-8 text-center text-mute">
      ยังไม่มีคอร์สในระบบ หากต้องการเป็นผู้สอน กรุณาติดต่อ ADMIN เพื่อขอรับสิทธิ์จัดการคอร์ส
    </div>
    <div v-else-if="!filtered.length" class="rounded-2xl border border-dashed border-gold-deep/50 bg-cream/70 p-8 text-center text-mute">ไม่พบคอร์สที่ตรงกับคำค้น ลองใช้คำอื่น</div>

    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <CourseCard v-for="c in filtered" :key="c.id" :course="c" />
    </div>
  </div>
</template>
