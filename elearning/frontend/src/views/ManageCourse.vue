<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api, { errMsg } from '../api.js';
import Icon from '../components/Icon.vue';

const route = useRoute();
const id = route.params.id;

const data = ref(null);
const error = ref('');
const saving = ref(false);
const file = ref(null);
const fileInput = ref(null);
const form = reactive({ title: '', type: 'video', url: '', body: '' });

const typeLabels = {
  video: 'วิดีโอ',
  pdf: 'เอกสาร PDF',
  link: 'ลิงก์ (เช่น YouTube)',
  text: 'ข้อความ',
};

const typeIcons = { video: 'play', pdf: 'file', link: 'link', text: 'text' };

async function load() {
  try {
    data.value = (await api.get(`/courses/${id}`)).data;
  } catch (e) {
    error.value = errMsg(e);
  }
}

function resetFile() {
  file.value = null;
  if (fileInput.value) fileInput.value.value = '';
}

async function addLesson() {
  error.value = '';
  saving.value = true;
  try {
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('type', form.type);
    if (form.type === 'link') fd.append('url', form.url);
    if (form.type === 'text') fd.append('body', form.body);
    if (file.value && (form.type === 'video' || form.type === 'pdf')) fd.append('file', file.value);
    await api.post(`/courses/${id}/lessons`, fd);
    form.title = '';
    form.url = '';
    form.body = '';
    resetFile();
    await load();
  } catch (e) {
    error.value = errMsg(e);
  } finally {
    saving.value = false;
  }
}

async function removeLesson(l) {
  if (!confirm(`ลบบทเรียน "${l.title}" ?`)) return;
  try {
    await api.delete(`/lessons/${l.id}`);
    await load();
  } catch (e) {
    error.value = errMsg(e);
  }
}

onMounted(load);
</script>

<template>
  <RouterLink to="/manage" class="inline-flex items-center gap-1.5 text-sm font-medium text-pine hover:underline"><Icon name="back" :size="16" />กลับไปรายการคอร์ส</RouterLink>
  <p v-if="error" class="alert my-4">{{ error }}</p>

  <div v-if="data">
    <p class="eyebrow mt-4">Lesson Editor</p>
    <h1 class="mb-6 mt-1 text-3xl text-pine">{{ data.course.title }}</h1>

    <p v-if="!data.isOwner" class="alert">คุณไม่มีสิทธิ์จัดการคอร์สนี้</p>

    <div v-else class="grid items-start gap-6 lg:grid-cols-[24rem_1fr]">
      <form class="card overflow-hidden" @submit.prevent="addLesson">
        <div class="band"><span class="badge-round"><Icon name="plus" :size="16" /></span><h2 class="text-lg">เพิ่มบทเรียน</h2></div>
        <div class="space-y-4 p-5">
          <div>
            <label class="label" for="ltitle">ชื่อบทเรียน</label>
            <input id="ltitle" v-model="form.title" class="input" required maxlength="200" />
          </div>
          <div>
            <label class="label" for="ltype">ชนิดเนื้อหา</label>
            <select id="ltype" v-model="form.type" class="input" @change="resetFile">
              <option v-for="(label, key) in typeLabels" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>

          <div v-if="form.type === 'video' || form.type === 'pdf'">
            <label class="label" for="lfile">
              {{ form.type === 'video' ? 'ไฟล์วิดีโอ (MP4 หรือ WebM)' : 'ไฟล์ PDF' }}
            </label>
            <input
              id="lfile"
              ref="fileInput"
              type="file"
              class="input file:mr-3 file:rounded-lg file:border-0 file:bg-pine file:px-3 file:py-1 file:text-xs file:text-gold-light"
              required
              :accept="form.type === 'video' ? 'video/mp4,video/webm' : 'application/pdf'"
              @change="file = $event.target.files[0] || null"
            />
          </div>
          <div v-else-if="form.type === 'link'">
            <label class="label" for="lurl">ลิงก์ (ขึ้นต้นด้วย https://)</label>
            <input id="lurl" v-model="form.url" type="url" class="input" required placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <div v-else>
            <label class="label" for="lbody">เนื้อหา</label>
            <textarea id="lbody" v-model="form.body" rows="6" class="input" required></textarea>
          </div>

          <button class="btn btn-chalk w-full" :disabled="saving">{{ saving ? 'กำลังบันทึก/อัปโหลด...' : 'เพิ่มบทเรียน' }}</button>
        </div>
      </form>

      <section class="card overflow-hidden">
        <div class="band"><span class="badge-round"><Icon name="layers" :size="16" /></span><h2 class="text-lg">บทเรียนในคอร์ส</h2><span class="ml-auto text-sm text-gold-pale/80">{{ data.lessons.length }} บท</span></div>
        <p v-if="!data.lessons.length" class="p-6 text-center text-mute">ยังไม่มีบทเรียน เพิ่มบทแรกได้จากแบบฟอร์มด้านข้าง</p>
        <ol v-else class="divide-y divide-line">
          <li v-for="(l, i) in data.lessons" :key="l.id" class="flex items-center gap-3 px-5 py-3.5">
            <span class="badge-round !h-8 !w-8 !text-xs">{{ i + 1 }}</span>
            <span class="min-w-0 flex-1 truncate">{{ l.title }}</span>
            <span class="pill-soft"><Icon :name="typeIcons[l.type]" :size="12" />{{ typeLabels[l.type] }}</span>
            <button class="btn btn-danger btn-sm" @click="removeLesson(l)"><Icon name="trash" :size="14" />ลบ</button>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>
