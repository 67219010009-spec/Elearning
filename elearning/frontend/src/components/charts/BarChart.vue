<script setup>
import { computed, ref } from 'vue';
import { useWidth, niceScale, fmtNum, fmtDate } from './utils.js';

// แท่งแนวตั้งแบบจัดกลุ่ม: labels = วันที่, series = [{ name, color, values }]
const props = defineProps({
  labels: { type: Array, required: true },
  series: { type: Array, required: true },
  height: { type: Number, default: 240 },
  summary: { type: String, default: 'กราฟแท่ง' },
});
const { el, width } = useWidth();
const M = { top: 14, right: 10, bottom: 28, left: 34 };
const innerW = computed(() => Math.max(10, width.value - M.left - M.right));
const innerH = computed(() => props.height - M.top - M.bottom);
const scale = computed(() => niceScale(Math.max(0, ...props.series.flatMap((s) => s.values))));
const n = computed(() => props.labels.length);
const slot = computed(() => innerW.value / Math.max(1, n.value));
const gap = computed(() => (slot.value > 10 ? 3 : 1));
const barW = computed(() => Math.max(1.5, (slot.value - gap.value * 2) / props.series.length));
const y = (v) => M.top + innerH.value - (v / scale.value.max) * innerH.value;
const bx = (i, si) => M.left + i * slot.value + gap.value + si * barW.value;

const xTicks = computed(() => {
  const maxLabels = Math.max(2, Math.floor(innerW.value / 70));
  const stepN = Math.max(1, Math.ceil(n.value / maxLabels));
  return props.labels.map((l, i) => ({ i, l })).filter(({ i }) => i % stepN === 0);
});
const hover = ref(null);
function onMove(e) {
  const r = e.currentTarget.getBoundingClientRect();
  const i = Math.floor((e.clientX - r.left - M.left) / slot.value);
  hover.value = i >= 0 && i < n.value ? i : null;
}
const tipX = computed(() => (hover.value === null ? 0 : M.left + (hover.value + 0.5) * slot.value));
const tipFlip = computed(() => tipX.value > width.value * 0.62);
</script>

<template>
  <div ref="el" class="relative w-full select-none">
    <svg :width="width" :height="height" role="img" :aria-label="summary" @pointermove="onMove" @pointerleave="hover = null" class="touch-pan-y">
      <g v-for="t in scale.ticks" :key="t">
        <line :x1="M.left" :x2="width - M.right" :y1="y(t)" :y2="y(t)" stroke="#E5D9B8" :stroke-dasharray="t === 0 ? '' : '3 4'" />
        <text :x="M.left - 8" :y="y(t) + 4" text-anchor="end" font-size="11" fill="#6B6A55">{{ fmtNum(t) }}</text>
      </g>
      <text v-for="t in xTicks" :key="t.i" :x="M.left + (t.i + 0.5) * slot" :y="height - 8" text-anchor="middle" font-size="11" fill="#6B6A55">{{ fmtDate(t.l) }}</text>
      <rect v-if="hover !== null" :x="M.left + hover * slot" :y="M.top" :width="slot" :height="innerH" fill="#E0B13C" opacity=".14" />
      <template v-for="(s, si) in series" :key="s.name">
        <rect
          v-for="(v, i) in s.values" :key="i"
          :x="bx(i, si)" :y="y(v)" :width="barW" :height="Math.max(0, y(0) - y(v))" :fill="s.color" rx="1.5"
        />
      </template>
    </svg>
    <div
      v-if="hover !== null"
      class="pointer-events-none absolute top-2 z-10 min-w-[8.5rem] rounded-xl border border-gold/40 bg-pine-dark px-3 py-2 text-xs text-gold-pale shadow-lg"
      :style="{ left: tipX + 'px', transform: tipFlip ? 'translateX(calc(-100% - 8px))' : 'translateX(8px)' }"
    >
      <p class="mb-1 font-medium text-gold-light">{{ fmtDate(labels[hover], { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
      <p v-for="s in series" :key="s.name" class="flex items-center justify-between gap-4">
        <span class="flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-full ring-1 ring-gold-pale/60" :style="{ background: s.color }"></i>{{ s.name }}</span>
        <b class="font-semibold text-white">{{ fmtNum(s.values[hover]) }}</b>
      </p>
    </div>
  </div>
</template>
