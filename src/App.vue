<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import Preloader from '@/components/Preloader.vue';
import AppHeader from '@/components/AppHeader.vue';
import HeroStage from '@/components/HeroStage.vue';
import ServicesSection from '@/components/ServicesSection.vue';
import ProjectsGallery from '@/components/ProjectsGallery.vue';
import PackageEstimator from '@/components/PackageEstimator.vue';
import ProcessSection from '@/components/ProcessSection.vue';
import BookingSection from '@/components/BookingSection.vue';
import AppFooter from '@/components/AppFooter.vue';
import MobileQuoteBar from '@/components/MobileQuoteBar.vue';
import ToastContainer from '@/components/ToastContainer.vue';
import { initSmoothScroll } from '@/composables/useSmoothScroll';

const heroRevealed = ref(false);
let cleanupScroll: (() => void) | null = null;

onMounted(() => {
  cleanupScroll = initSmoothScroll();
});

onUnmounted(() => {
  cleanupScroll?.();
});
</script>

<template>
  <div class="min-h-screen bg-[#050505] text-[#F5F5F5]">
    <Preloader @complete="heroRevealed = true" />
    <AppHeader />

    <main>
      <HeroStage :revealed="heroRevealed" />
      <ServicesSection />
      <ProjectsGallery />
      <PackageEstimator />
      <ProcessSection />
      <BookingSection />
    </main>

    <AppFooter />
    <MobileQuoteBar />
    <ToastContainer />
  </div>
</template>
