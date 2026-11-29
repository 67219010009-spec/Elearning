<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../stores/auth.js';
import { errMsg } from '../api.js';
import AuthCard from '../components/AuthCard.vue';
import Icon from '../components/Icon.vue';
const auth = useAuth(); const route = useRoute(); const router = useRouter();
const username = ref(''); const password = ref(''); const error = ref(''); const loading = ref(false);
async function submit() {
  error.value = ''; loading.value = true;
  try { await auth.login(username.value, password.value); router.push(route.query.redirect || (auth.isAdmin ? '/admin' : '/')); }
  catch (e) { error.value = errMsg(e); } finally { loading.value = false; }
}
</script>
<template>
  <AuthCard title="เข้าสู่ระบบ" subtitle="กลับมาเรียนต่อจากที่ค้างไว้">
    <p v-if="error" class="alert mb-4" role="alert">{{ error }}</p>
    <form class="space-y-4" @submit.prevent="submit">
      <div>
        <label class="label" for="username">ชื่อผู้ใช้</label>
        <div class="relative"><Icon name="user" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-deep" /><input id="username" v-model="username" class="input pl-10" required maxlength="50" autocomplete="username" /></div>
      </div>
      <div>
        <label class="label" for="password">รหัสผ่าน</label>
        <div class="relative"><Icon name="lock" :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-deep" /><input id="password" v-model="password" type="password" class="input pl-10" required autocomplete="current-password" /></div>
      </div>
      <button class="btn btn-chalk w-full !py-2.5 text-[15px]" :disabled="loading">{{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}</button>
    </form>
    <p class="mt-5 text-center text-sm text-mute">ยังไม่มีบัญชี? <RouterLink to="/register" class="font-semibold text-pine underline decoration-gold-deep underline-offset-4">สมัครสมาชิก</RouterLink></p>
  </AuthCard>
</template>
