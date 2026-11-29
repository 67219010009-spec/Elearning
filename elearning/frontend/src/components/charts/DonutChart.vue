<script setup>
import { computed } from 'vue';
import { fmtNum } from './utils.js';

// segments: [{ label, value, color }]
const props = defineProps({
  segments: { type: Array, required: true },
  centerLabel: { type: String, default: 'ทั้งหมด' },
  size: { type: Number, default: 176 },
});
const total = computed(() => props.segments.reduce((a, s) => a + s.value, 0));
const R = 42; const C = 2 * Math.PI * R;
const arcs = computed(() => {
  let acc = 0;
  return props.segments.map((s) => {
    const len = total.value ? (s.value / total.value) * C : 0;
    const a = { ...s, len, off: -acc };
    acc += len;
    return a;
  });
});
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
    <div class="relative" :style="{ width: size + 'px', height: size + 'px' }">
      <svg viewBox="0 0 100 100" :width="size" :height="size" role="img" :aria-label="segments.map((s) => `${s.label} ${fmtNum(s.value)}`).join(', ')">
        <circle cx="50" cy="50" :r="R" fill="none" stroke="#E2D1A4" stroke-width="13" opacity=".55" />
        <g transform="rotate(-90 50 50)">
          <circle
            v-for="a in arcs" :key="a.label" cx="50" cy="50" :r="R" fill="none" :stroke="a.color" stroke-width="13"
            :stroke-dasharray="`${Math.max(0, a.len - (arcs.length > 1 && a.len > 0 ? 1.2 : 0))} ${C}`" :stroke-dashoffset="a.off"
          />
        </g>
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="font-brand text-2xl font-semibold text-pine">{{ fmtNum(total) }}</span>
        <span class="text-xs text-mute">{{ centerLabel }}</span>
      </div>
    </div>
    <ul class="space-y-2 text-sm">
      <li v-for="s in segments" :key="s.label" class="flex items-center gap-2.5">
        <i class="h-3 w-3 rounded-full" :style="{ background: s.color }"></i>
        <span class="text-pine">{{ s.label }}</span>
        <b class="ml-auto pl-4 font-semibold">{{ fmtNum(s.value) }}</b>
        <span class="w-11 text-right text-xs text-mute">{{ total ? Math.round((s.value / total) * 100) : 0 }}%</span>
      </li>
    </ul>
  </div>
</template>
