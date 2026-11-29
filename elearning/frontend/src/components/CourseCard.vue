<script setup>
import { computed } from 'vue';
import { spine } from '../spine.js';
import Icon from './Icon.vue';
const props = defineProps({ course: { type: Object, required: true }, progress: { type: Boolean, default: false } });
const percent = computed(() => (props.course.lesson_count ? Math.round((props.course.done_count / props.course.lesson_count) * 100) : 0));
</script>
<template>
  <RouterLink :to="`/courses/${course.id}`" class="group flex overflow-hidden rounded-2xl border border-line bg-cream shadow-card transition-shadow hover:shadow-[0_12px_30px_-12px_rgba(15,61,42,.4)]">
    <span class="w-1.5 shrink-0" :style="{ background: spine(course.id) }"></span>
    <div class="flex min-w-0 flex-1 flex-col p-5">
      <div class="flex items-center gap-2">
        <span class="pill"><Icon name="book" :size="12" />{{ course.lesson_count }} บทเรียน</span>
        <span v-if="progress && percent === 100" class="pill-soft"><Icon name="check" :size="12" />เรียนจบแล้ว</span>
      </div>
      <h2 class="mt-3 text-lg leading-snug text-pine">{{ course.title }}</h2>
      <p class="mt-2 flex items-center gap-2 text-sm text-mute"><Icon name="cap" :size="16" class="text-gold-deep" />สอนโดย {{ course.instructor_name }}</p>
      <p v-if="course.description" class="mt-2 line-clamp-2 text-sm text-ink/80">{{ course.description }}</p>

      <div v-if="progress" class="mt-4">
        <div class="flex justify-between text-xs text-mute"><span>เรียนแล้ว {{ course.done_count }}/{{ course.lesson_count }} บท</span><b class="text-pine">{{ percent }}%</b></div>
        <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-dark/60"><div class="h-full rounded-full bg-gradient-to-r from-gold to-gold-light" :style="{ width: percent + '%' }"></div></div>
      </div>

      <div class="mt-auto pt-4">
        <div class="flex items-center justify-between border-t border-dashed border-sand-dark pt-3 text-xs text-mute">
          <span>{{ progress ? 'เรียนต่อ' : 'ดูรายละเอียดคอร์ส' }}</span>
          <Icon name="play" :size="14" class="text-gold-deep transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </div>
  </RouterLink>
</template>
