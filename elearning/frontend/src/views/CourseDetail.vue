<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api, { errMsg } from '../api.js';
import { useAuth } from '../stores/auth.js';
import { spine } from '../spine.js';
import LessonViewer from '../components/LessonViewer.vue';
import Icon from '../components/Icon.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuth();

const data = ref(null);
const current = ref(null);
const error = ref('');

const canView = computed(() => !!data.value && (data.value.enrolled || data.value.isOwner));
const done = computed(() => new Set(data.value?.completed || []));
const percent = computed(() => {
  const n = data.value?.lessons.length || 0;
  return n ? Math.round((done.value.size / n) * 100) : 0;
});

async function load() {
  error.value = '';
  try {
    data.value = (await api.get(`/courses/${route.params.id}`)).data;
    current.value = data.value.lessons[0] || null;
  } catch (e) {
    error.value = errMsg(e);
  }
}

async function enroll() {
  if (!auth.isLoggedIn) {
    return router.push({ path: '/login', query: { redirect: route.fullPath } });
  }
  try {
    await api.post(`/courses/${route.params.id}/enroll`);
    await load();
  } catch (e) {
    error.value = errMsg(e);
  }
}

async function complete() {
  try {
    await api.post(`/lessons/${current.value.id}/complete`);
    if (!done.value.has(current.value.id)) data.value.completed.push(current.value.id);
  } catch (e) {
    error.value = errMsg(e);
  }
}

watch(() => route.params.id, load, { immediate: true });
</script>

<template>
  <p v-if="error" class="alert mb-4">{{ error }}</p>

  <div v-if="data">
    <header class="card mb-6 flex overflow-hidden">
      <span class="w-2 shrink-0" :style="{ background: spine(data.course.id) }"></span>
      <div class="min-w-0 flex-1 p-6">
        <p class="eyebrow">Course</p>
        <h1 class="mt-1 text-3xl text-pine">{{ data.course.title }}</h1>
        <p class="mt-2 flex items-center gap-2 text-sm text-mute"><Icon name="cap" :size="16" class="text-gold-deep" />สอนโดย {{ data.course.instructor_name }}</p>
        <p v-if="data.course.description" class="mt-3 max-w-prose whitespace-pre-line text-ink/85">{{ data.course.description }}</p>

        <div v-if="!canView" class="mt-5 flex flex-wrap items-center gap-3">
          <button class="btn btn-chalk" @click="enroll"><Icon name="plus" :size="16" />ลงทะเบียนเรียน</button>
          <span class="text-sm text-mute">ลงทะเบียนแล้วจึงจะเปิดบทเรียนได้</span>
        </div>
        <div v-else-if="data.enrolled" class="mt-5 max-w-sm">
          <div class="mb-1.5 flex justify-between text-sm"><span class="text-pine">ความคืบหน้า</span><b class="text-pine">{{ percent }}%</b></div>
          <div class="h-2.5 overflow-hidden rounded-full bg-sand-dark/60"><div class="h-full rounded-full bg-gradient-to-r from-gold to-gold-light transition-[width] duration-500 motion-reduce:transition-none" :style="{ width: percent + '%' }"></div></div>
        </div>
        <RouterLink v-else :to="`/manage/${data.course.id}`" class="btn btn-ghost mt-5">แก้ไขบทเรียนของคอร์สนี้</RouterLink>
      </div>
    </header>

    <p v-if="!data.lessons.length" class="rounded-2xl border border-dashed border-gold-deep/50 bg-cream/70 p-8 text-center text-mute">คอร์สนี้ยังไม่มีบทเรียน</p>

    <div v-else class="grid items-start gap-6 md:grid-cols-[18rem_1fr]">
      <div class="panel overflow-hidden !rounded-2xl">
        <div class="band !rounded-t-2xl !py-3"><Icon name="book" :size="18" /><h2 class="text-base">บทเรียน</h2><span class="ml-auto text-xs text-gold-pale/80">{{ done.size }}/{{ data.lessons.length }}</span></div>
        <ol class="space-y-1.5 p-3">
          <li v-for="(l, i) in data.lessons" :key="l.id">
            <button
              :disabled="!canView"
              class="flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors disabled:opacity-60"
              :class="current?.id === l.id && canView ? 'border-pine bg-pine text-gold-light' : 'border-sand-dark/70 bg-cream hover:border-gold-deep'"
              @click="current = l"
            >
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                :class="done.has(l.id) ? 'bg-gradient-to-b from-gold-light to-gold text-pine-dark' : 'border border-current'"
              >
                <Icon v-if="done.has(l.id)" name="check" :size="14" /><template v-else>{{ i + 1 }}</template>
              </span>
              <span class="min-w-0 flex-1">{{ l.title }}</span>
            </button>
          </li>
        </ol>
      </div>

      <section v-if="canView && current" class="card p-5 sm:p-6">
        <h2 class="mb-4 text-xl text-pine">{{ current.title }}</h2>
        <LessonViewer :lesson="current" />
        <button
          v-if="data.enrolled"
          class="btn mt-5"
          :class="done.has(current.id) ? '' : 'btn-chalk'"
          :disabled="done.has(current.id)"
          @click="complete"
        >
          <Icon name="check" :size="16" />{{ done.has(current.id) ? 'เรียนบทนี้จบแล้ว' : 'ทำเครื่องหมายว่าเรียนจบ' }}
        </button>
      </section>
      <section v-else class="rounded-2xl border border-dashed border-gold-deep/50 bg-cream/70 p-10 text-center text-mute">
        <Icon name="lock" :size="22" class="mx-auto mb-2 text-gold-deep" />
        ลงทะเบียนเพื่อเริ่มเรียนบทเรียนเหล่านี้
      </section>
    </div>
  </div>
</template>
