import { ref, onMounted, onBeforeUnmount } from 'vue';

// สีของกราฟ (โทนเดียวกับธีม: เขียวไผ่ / ทอง / แดงตราประทับ / เขียวน้ำทะเล)
export const CHART_COLORS = { pine: '#1B5A3D', gold: '#D9A62E', seal: '#B5442E', teal: '#2F6F73', ink: '#1B2A22' };

// วัดความกว้างของกล่อง เพื่อวาด SVG ตามขนาดจริง (ตัวหนังสือไม่ยืด)
export function useWidth(initial = 640) {
  const el = ref(null);
  const width = ref(initial);
  let ro;
  onMounted(() => {
    if (!el.value) return;
    width.value = Math.max(240, Math.floor(el.value.clientWidth));
    ro = new ResizeObserver(([e]) => { width.value = Math.max(240, Math.floor(e.contentRect.width)); });
    ro.observe(el.value);
  });
  onBeforeUnmount(() => ro && ro.disconnect());
  return { el, width };
}

// หาค่าแกนที่ "สวย" (1, 2, 5 × 10^n)
export function niceScale(max, ticks = 4) {
  if (!max || max <= 0) return { max: ticks, step: 1, ticks: Array.from({ length: ticks + 1 }, (_, i) => i) };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step) * step;
  const list = [];
  for (let v = 0; v <= top + step / 2; v += step) list.push(Math.round(v * 1e6) / 1e6);
  return { max: top, step, ticks: list };
}

export const fmtNum = (n) => Number(n || 0).toLocaleString('th-TH');

// 'YYYY-MM-DD' -> วันที่ไทยแบบสั้น (ไม่พึ่ง timezone ของเครื่อง)
export function fmtDate(iso, opts = { day: 'numeric', month: 'short' }) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('th-TH', opts);
}
