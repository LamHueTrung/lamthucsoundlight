<script setup lang="ts">
import { ArrowRight, ChevronDown, Phone } from 'lucide-vue-next';
import { MOBILE_INTRO_SCENE, type MobileStoryChapter } from '@/data/mobileChapters';
import { useMobileScrollytelling } from '@/composables/useMobileScrollytelling';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { useToast } from '@/composables/useToast';
import { scrollToTarget } from '@/composables/useSmoothScroll';
import { ref } from 'vue';
import MobileChapterIndicator from './MobileChapterIndicator.vue';
import StageStoryContent from './StageStoryContent.vue';
import MobileStageNavigation from './MobileStageNavigation.vue';

const props = defineProps<{
  revealed: boolean;
}>();

const runwayRef = ref<HTMLElement | null>(null);

const {
  chapters,
  scrollProgress,
  activeSceneIndex,
  activeChapter,
  sceneTransforms,
  hasScrolled,
  reducedMotion,
  jumpToScene,
} = useMobileScrollytelling(runwayRef);

const { selectEventCategory, selectPackage } = useQuoteEstimator();
const { pushToast } = useToast();

function handleExploreChapter(chapter: MobileStoryChapter): void {
  selectEventCategory(chapter.category);
  selectPackage(chapter.recommendedPackageId);
  pushToast(
    `Đã chọn chủ đề ${chapter.eventTitle}`,
    'Bảng dự toán đã cập nhật gói dịch vụ phù hợp.',
    'info',
    2600
  );
  scrollToTarget('#packages', -60);
}
</script>

<template>
  <div class="bg-[#050505]">
    <!-- True Multi-Scene Cinematic Mobile Scrollytelling Runway (400svh = 4 Smoothly Scrubbed Real-Photo Scenes) -->
    <div
      ref="runwayRef"
      class="relative w-full bg-[#050505]"
      :class="reducedMotion ? 'min-h-[100svh]' : 'h-[400svh]'"
    >
      <div
        class="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#050505] transition-opacity duration-700"
        :class="props.revealed ? 'opacity-100' : 'opacity-0'"
      >
        <!-- REAL PHOTOGRAPHIC SCENE STACK (Scrubbed Cross-Dissolve + Cinematic Dolly, ZERO Fake Vector/Neon Blobs) -->
        <div class="absolute inset-0 bg-[#050505]">
          <!-- Scene 0: Full-Bleed Portrait Real Stage Rig (Starlight Ceiling + Truss + 6 Par LED + 4 Beam + Audio Rack) -->
          <div
            class="absolute inset-0 will-change-transform origin-center"
            :style="{
              transform: `scale(${sceneTransforms.intro.scale.toFixed(4)})`,
            }"
          >
            <img
              :src="MOBILE_INTRO_SCENE.image"
              :alt="MOBILE_INTRO_SCENE.imageAlt"
              referrerpolicy="no-referrer"
              fetchpriority="high"
              decoding="async"
              class="h-full w-full object-cover select-none"
              :style="{ objectPosition: MOBILE_INTRO_SCENE.objectPosition }"
            />
          </div>

          <!-- Scenes 1, 2, 3: Real Event Photographs Cross-Dissolving 1:1 with Finger Scroll -->
          <div
            v-for="(chapter, idx) in chapters"
            :key="`photo-${chapter.id}`"
            class="absolute inset-0 will-change-transform origin-center"
            :style="{
              opacity: sceneTransforms.chapters[idx].photoOpacity.toFixed(3),
              transform: `scale(${sceneTransforms.chapters[idx].scale.toFixed(4)})`,
            }"
          >
            <img
              :src="chapter.image"
              :alt="chapter.imageAlt"
              referrerpolicy="no-referrer"
              loading="eager"
              decoding="async"
              class="h-full w-full object-cover select-none"
              :style="{ objectPosition: chapter.objectPosition }"
            />
          </div>
        </div>

        <!-- Editorial Vignette Scrims: Crystal Clear Stage Photography in Upper 62%, Rich Contrast Below -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050505]/80 via-[#050505]/30 to-transparent"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent"
          aria-hidden="true"
        />

        <!-- FOREGROUND EDITORIAL LAYER (Safe-Area Aware for iOS Notch & Dynamic Island) -->
        <div
          class="relative z-10 flex h-full w-full flex-col justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+4.1rem)] pb-[max(env(safe-area-inset-bottom,0px),24px)]"
        >
          <!-- Minimalist Hairline Progress Header -->
          <MobileChapterIndicator
            :active-chapter="activeChapter"
            :progress="scrollProgress"
          />

          <!-- Right-Edge Vertical Chapter Rail -->
          <div class="pointer-events-auto absolute right-2 top-1/2 z-20 -translate-y-1/2">
            <MobileStageNavigation
              :active-scene-index="activeSceneIndex"
              @select-scene="jumpToScene"
            />
          </div>

          <!-- Lower Story Stage (One Scene Visible at a Time, Continuously Scrubbed) -->
          <div class="relative min-h-[250px]">
            <!-- INTRO SCENE 0 CONTENT -->
            <div
              class="absolute inset-x-0 bottom-0 will-change-transform"
              :class="activeSceneIndex === 0 ? 'pointer-events-auto' : 'pointer-events-none'"
              :style="{
                opacity: sceneTransforms.intro.opacity.toFixed(3),
                transform: `translate3d(0, ${sceneTransforms.intro.textY.toFixed(1)}px, 0)`,
              }"
            >
              <div class="space-y-3 pr-8">
                <p class="text-xs font-medium tracking-[0.16em] text-[#F59E0B]">
                  {{ MOBILE_INTRO_SCENE.kicker }}
                </p>
                <h1 class="text-[clamp(1.85rem,8vw,2.4rem)] font-semibold leading-[1.12] tracking-tight text-[#F5F5F5]">
                  {{ MOBILE_INTRO_SCENE.headline }}
                </h1>
                <p class="text-xs leading-relaxed text-[#D4D4D8]">
                  {{ MOBILE_INTRO_SCENE.subline }}
                </p>

                <div class="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    class="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 text-sm font-semibold text-[#050505] transition-transform duration-150 active:scale-[0.97] active:bg-[#D97706] cursor-pointer"
                    @click="scrollToTarget('#packages', -60)"
                  >
                    <span>Dự toán ngay</span>
                    <ArrowRight class="h-4 w-4 shrink-0" />
                  </button>

                  <a
                    href="tel:0769373467"
                    class="inline-flex h-12 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-[#0C0C0E]/80 px-4 text-xs font-medium text-[#F5F5F5] backdrop-blur-md transition-transform duration-150 active:scale-[0.97]"
                  >
                    <Phone class="h-4 w-4 text-[#F59E0B]" />
                    <span>Gọi ngay</span>
                  </a>
                </div>

                <!-- Auto-Hiding Scroll Hint -->
                <div
                  v-if="!hasScrolled && !reducedMotion"
                  class="flex items-center gap-1.5 pt-2 text-[11px] font-medium tracking-[0.18em] text-[#A1A1AA]"
                  aria-hidden="true"
                >
                  <span>CUỘN ĐỂ KHÁM PHÁ</span>
                  <ChevronDown class="h-3.5 w-3.5 text-[#F59E0B] animate-scroll-cue" />
                </div>
              </div>
            </div>

            <!-- CHAPTERS 01, 02, 03 CONTENT (1:1 Scrubbed Crossfade & Parallax) -->
            <StageStoryContent
              v-for="(chapter, idx) in chapters"
              :key="`story-${chapter.id}`"
              :chapter="chapter"
              :opacity="sceneTransforms.chapters[idx].opacity"
              :translate-y="sceneTransforms.chapters[idx].textY"
              :is-active="activeSceneIndex === idx + 1"
              @explore="handleExploreChapter"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Clean Editorial Conversion Bridge Into Services & Estimator -->
    <div class="border-t border-white/10 bg-[#050505] px-5 py-12">
      <p class="text-xs font-medium tracking-[0.14em] text-[#F59E0B]">
        Lâm Thức Sound & Light
      </p>
      <h2 class="mt-2.5 text-2xl font-semibold leading-snug text-[#F5F5F5]">
        Tư vấn cấu hình & báo giá nhanh qua điện thoại
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
        Tính chi phí trực tuyến theo số bàn tiệc hoặc gọi trực tiếp kỹ thuật viên để nhận sơ đồ bố trí ánh sáng và âm thanh cho rạp tiệc của bạn.
      </p>

      <div class="mt-6 flex flex-col gap-3">
        <button
          type="button"
          class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#050505] transition-transform duration-150 active:scale-[0.98] active:bg-[#D97706] cursor-pointer"
          @click="scrollToTarget('#packages', -60)"
        >
          <span>DỰ TOÁN CHI PHÍ NGAY</span>
          <ArrowRight class="h-4 w-4" />
        </button>

        <div class="grid grid-cols-2 gap-2.5">
          <a
            href="tel:0769373467"
            class="inline-flex h-12 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0C0C0E] px-3 font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums transition-transform duration-150 active:scale-[0.98]"
          >
            <Phone class="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>076.937.3467</span>
          </a>
          <a
            href="tel:0879635979"
            class="inline-flex h-12 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0C0C0E] px-3 font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums transition-transform duration-150 active:scale-[0.98]"
          >
            <Phone class="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>087.963.5979</span>
          </a>
        </div>

        <button
          type="button"
          class="inline-flex h-11 w-full items-center justify-center rounded-lg text-xs font-medium text-[#A1A1AA] transition-colors active:text-[#F5F5F5] cursor-pointer"
          @click="scrollToTarget('#projects', -60)"
        >
          Xem công trình thực tế →
        </button>
      </div>
    </div>
  </div>
</template>
