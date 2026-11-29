// สีประจำคอร์ส (สันหนังสือ) โทนเดียวกับธีมเขียว-ทอง เลือกจาก id
const COLORS = ['#1B5A3D', '#C9962A', '#9C3F2B', '#2F6F73', '#6B5B2E'];
export const spine = (id) => COLORS[Number(id) % COLORS.length];
