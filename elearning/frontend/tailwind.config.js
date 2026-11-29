/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        // เขียวไผ่เข้ม (แถบหัว/ปุ่มหลัก)
        pine: { DEFAULT: '#0F3D2A', dark: '#0A2A1C', mid: '#1B5A3D', soft: '#2E7656' },
        // ทองจากภาพตัวอย่าง
        gold: { DEFAULT: '#E0B13C', light: '#F3D36B', deep: '#A97C12', pale: '#F5E6B8' },
        // กระดาษ/ครีม
        cream: '#FFFAF0',
        sand: { DEFAULT: '#F1E3C2', dark: '#E2D1A4' },
        seal: '#B5442E', // สีแดงตราประทับ 学
        // ชื่อเดิม (คงไว้ให้ class เก่ายังใช้ได้)
        board: { DEFAULT: '#0F3D2A', dark: '#0A2A1C' },
        chalk: { DEFAULT: '#E0B13C', dark: '#C99A22' },
        ink: '#1B2A22',
        mute: '#6B6A55',
        line: '#E5D9B8',
        paper: '#F6EFDC',
      },
      fontFamily: {
        sans: ['"Noto Sans Thai Looped"', '"Noto Sans Thai"', 'system-ui', 'sans-serif'],
        display: ['"Noto Sans Thai Looped"', '"Noto Sans Thai"', 'sans-serif'],
        brand: ['Cinzel', '"Noto Sans Thai Looped"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,61,42,.06), 0 8px 24px -10px rgba(15,61,42,.22)',
        gold: '0 4px 14px -4px rgba(185,138,31,.55)',
      },
    },
  },
};
