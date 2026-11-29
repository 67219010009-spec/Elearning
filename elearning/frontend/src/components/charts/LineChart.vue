<script setup>
import { computed, ref } from 'vue';
import { useWidth, niceScale, fmtNum, fmtDate } from './utils.js';

// labels: ['2026-11-01', ...]   series: [{ name, color, values: [], area?: true }]
const props = defineProps({
  labels: { type: Array, required: true },
  series: { type: Array, required: true },
  height: { type: Number, default: 260 },
  summary: { type: String, default: 'กราฟเส้น' },
});

const { el, width } = useWidth();
const M = { top: 14, right: 14, bottom: 28, left: 40 };
const innerW = computed(() => Math.max(10, width.value - M.left - M.right));
const innerH = computed(() => props.height - M.top - M.bottom);
const scale = computed(() => niceScale(Math.max(0, ...props.series.flatMap((s) => s.values))));
const n = computed(() => props.labels.length);
const x = (i) => M.left + (n.value <= 1 ? innerW.value / 2 : (i / (n.value - 1)) * innerW.value);
const y = (v) => M.top + innerH.value - (v / scale.value.max) * innerH.value;

const line = (s) => s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
const area = (s) => `${line(s)} L${x(n.value - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;

// ป้ายแกน X: เลือกเฉพาะบางจุดไม่ให้ทับกัน
const xTicks = computed(() => {
  const maxLabels = Math.max(2, Math.floor(innerW.value / 70));
  const stepN = Math.max(1, Math.ceil(n.value / maxLabels));
  return props.labels.map((l, i) => ({ i, l })).filter(({ i }) => i % stepN === 0 || i === n.value - 1).filter(({ i }) => i === n.value - 1 || n.value - 1 - i >= stepN * 0.6);
});

const hover = ref(null);
function onMove(e) {
  const r = e.currentTarget.getBoundingClientRect();
  const px = e.clientX - r.left - M.left;
  hover.value = Math.min(n.value - 1, Math.max(0, Math.round((px / innerW.value) * (n.value - 1))));
}
const tipLeft = computed(() => {
  if (hover.value === null) return 0;
  const left = x(hover.value);
  return left > width.value * 0.62 ? left - 12 : left + 12;
});
const tipFlip = computed(() => hover.value !== null && x(hover.value) > width.value * 0.62);
</script>

<template>
  <div ref="el" class="relative w-full select-none">
    <svg :width="width" :height="height" role="img" :aria-label="summary" @pointermove="onMove" @pointerleave="hover = null" class="touch-pan-y">
      <g v-for="t in scale.ticks" :key="t">
        <line :x1="M.left" :x2="width - M.right" :y1="y(t)" :y2="y(t)" stroke="#E5D9B8" :stroke-dasharray="t === 0 ? '' : '3 4'" />
        <text :x="M.left - 8" :y="y(t) + 4" text-anchor="end" font-size="11" fill="#6B6A55">{{ fmtNum(t) }}</text>
      </g>
      <text v-for="t in xTicks" :key="t.i" :x="x(t.i)" :y="height - 8" :text-anchor="x(t.i) + 26 > width ? 'end' : 'middle'" font-size="11" fill="#6B6A55">{{ fmtDate(t.l) }}</text>

      <template v-for="s in series" :key="s.name">
        <path v-if="s.area" :d="area(s)" :fill="s.color" opacity=".16" />
        <path :d="line(s)" fill="none" :stroke="s.color" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />
      </template>

      <template v-if="hover !== null">
        <line :x1="x(hover)" :x2="x(hover)" :y1="M.top" :y2="M.top + innerH" stroke="#0F3D2A" stroke-opacity=".35" />
        <circle v-for="s in series" :key="s.name" :cx="x(hover)" :cy="y(s.values[hover])" r="4.5" fill="#FFFAF0" :stroke="s.color" stroke-width="2.4" />
      </template>
      <rect :x="M.left" :y="M.top" :width="innerW" :height="innerH" fill="transparent" />
    </svg>

    <div
      v-if="hover !== null"
      class="pointer-events-none absolute top-2 z-10 min-w-[8.5rem] rounded-xl border border-gold/40 bg-pine-dark px-3 py-2 text-xs text-gold-pale shadow-lg"
      :style="{ left: tipLeft + 'px', transform: tipFlip ? 'translateX(-100%)' : 'none' }"
    >
      <p class="mb-1 font-medium text-gold-light">{{ fmtDate(labels[hover], { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
      <p v-for="s in series" :key="s.name" class="flex items-center justify-between gap-4">
        <span class="flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-full ring-1 ring-gold-pale/60" :style="{ background: s.color }"></i>{{ s.name }}</span>
        <b class="font-semibold text-white">{{ fmtNum(s.values[hover]) }}</b>
      </p>
    </div>
  </div>
</template>
