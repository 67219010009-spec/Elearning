<script setup>
import LogoGold from '../assets/img/logo-brush-gold.png';
defineProps({ title: String, subtitle: String });
</script>
<template>
  <div class="w-full max-w-md">
    <!-- ตราสัญลักษณ์เขียว-ทอง วางคาบขอบการ์ด -->
    <div class="relative z-10 mx-auto -mb-14 flex h-28 w-28 items-center justify-center rounded-full border-2 border-gold bg-gradient-to-br from-pine-mid to-pine-dark shadow-xl ring-4 ring-cream/70">
      <img :src="LogoGold" alt="ZhuXue" class="h-[78px] w-[78px]" />
    </div>
    <div class="overflow-hidden rounded-3xl border border-gold/40 bg-cream/95 shadow-[0_24px_60px_-20px_rgba(10,42,28,.55)] backdrop-blur">
      <div class="h-2 bg-gradient-to-r from-pine-dark via-gold to-pine-dark"></div>
      <div class="px-7 pb-8 pt-[4.5rem]">
        <p class="text-center font-brand text-sm font-semibold tracking-[.3em] text-gold-deep">ZHUXUE E-LEARNING</p>
        <h1 class="mt-1 text-center text-2xl text-pine">{{ title }}</h1>
        <p v-if="subtitle" class="mt-1 text-center text-sm text-mute">{{ subtitle }}</p>
        <div class="mt-6"><slot /></div>
      </div>
    </div>
  </div>
</template>
