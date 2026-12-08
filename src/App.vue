<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import Preloader from '@/components/Preloader.vue';
import StageLightCanvas from '@/components/StageLightCanvas.vue';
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
  <div class="relative min-h-screen bg-[#09090B] text-[#F5F5F5]">
    <!-- Fixed Cinematic Concert Stage Lighting Backdrop -->
    <div
      class="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <img
        src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1920&q=80"
        alt=""
        referrerpolicy="no-referrer"
        class="h-full w-full object-cover object-center opacity-30 scale-105"
      />
      <div
        class="absolute inset-0 bg-gradient-to-b from-[#09090B]/75 via-[#09090B]/65 to-[#09090B]/90"
      />
    </div>

    <StageLightCanvas />
    <Preloader @complete="heroRevealed = true" />
    <AppHeader />

    <main class="relative z-10">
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
