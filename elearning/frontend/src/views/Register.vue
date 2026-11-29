<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth.js';
import { errMsg } from '../api.js';
import AuthCard from '../components/AuthCard.vue';
import Icon from '../components/Icon.vue';
const auth = useAuth(); const router = useRouter();
const form = reactive({ name: '', username: '', password: '' });
const error = ref(''); const loading = ref(false);
async function submit() {
  error.value = ''; loading.value = true;
  try { await auth.register({ ...form }); router.push('/'); }
  catch (e) { error.value = errMsg(e); } finally { loading.value = false; }
}
</script>
<template>
  <AuthCard title="สมัครสมาชิก" subtitle="เริ่มต้นเส้นทางการเรียนรู้ของคุณ">
    <p v-if="error" class="alert mb-4" role="alert">{{ error }}</p>
    <form class="space-y-4" @submit.prevent="submit">
      <div>
        <label class="label" for="name">ชื่อที่แสดง</label>
        <div class="relative"><Icon name="user" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-deep" /><input id="name" v-model="form.name" class="input pl-10" required maxlength="100" autocomplete="name" /></div>
      </div>
      <div>
        <label class="label" for="username">ชื่อผู้ใช้</label>
        <input id="username" v-model="form.username" class="input" required minlength="3" maxlength="50" pattern="[A-Za-z0-9_.-]+" autocomplete="username" />
        <p class="mt-1 text-xs text-mute">ใช้ a-z, 0-9, จุด (.) ขีด (-) หรือขีดล่าง (_)</p>
      </div>
      <div>
        <label class="label" for="password">รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)</label>
        <div class="relative"><Icon name="lock" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-deep" /><input id="password" v-model="form.password" type="password" class="input pl-10" required minlength="8" maxlength="100" autocomplete="new-password" /></div>
      </div>
      <p class="flex gap-2 rounded-xl border border-gold/40 bg-gold-pale/60 p-3 text-sm text-pine-dark"><Icon name="shield" :size="17" class="mt-0.5 text-gold-deep" /><span>บัญชีใหม่จะเป็นนักเรียน หากต้องการสิทธิ์ผู้สอน กรุณาติดต่อ ADMIN เพื่อให้ตรวจสอบและกำหนดสิทธิ์</span></p>
      <button class="btn btn-chalk w-full !py-2.5 text-[15px]" :disabled="loading">{{ loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก' }}</button>
    </form>
    <p class="mt-5 text-center text-sm text-mute">มีบัญชีอยู่แล้ว? <RouterLink to="/login" class="font-semibold text-pine underline decoration-gold-deep underline-offset-4">เข้าสู่ระบบ</RouterLink></p>
  </AuthCard>
</template>
