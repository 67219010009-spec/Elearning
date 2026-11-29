<script setup>
import { computed } from 'vue';
import { fmtNum } from './utils.js';

// แท่งแนวนอน (HTML+CSS ล้วน ใช้ชื่อภาษาไทยยาว ๆ ได้ดี)
// items: [{ label, values: [n, ...] }]   series: [{ name, color }]   suffix: '%' ถ้าต้องการ
const props = defineProps({
  items: { type: Array, required: true },
  series: { type: Array, required: true },
  suffix: { type: String, default: '' },
  max: { type: Number, default: 0 },
});
const top = computed(() => props.max || Math.max(1, ...props.items.flatMap((i) => i.values)));
const pct = (v) => Math.max(v > 0 ? 2 : 0, (v / top.value) * 100);
</script>

<template>
  <ul class="space-y-3.5">
    <li v-for="(it, idx) in items" :key="idx">
      <p class="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span class="min-w-0 truncate font-medium text-pine" :title="it.label">{{ it.label }}</span>
        <span class="shrink-0 text-xs text-mute">
          <template v-for="(v, si) in it.values" :key="si"><span v-if="si"> · </span>{{ fmtNum(v) }}{{ suffix }}</template>
        </span>
      </p>
      <div class="space-y-1" role="img" :aria-label="`${it.label}: ` + it.values.map((v, i) => `${series[i].name} ${fmtNum(v)}${suffix}`).join(', ')">
        <div v-for="(v, si) in it.values" :key="si" class="h-2.5 overflow-hidden rounded-full bg-sand-dark/60">
          <div class="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" :style="{ width: pct(v) + '%', background: series[si].color }"></div>
        </div>
      </div>
    </li>
  </ul>
</template>
