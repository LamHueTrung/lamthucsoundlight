<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, CheckCircle2, SlidersHorizontal, Sparkles } from 'lucide-vue-next';
import { LIGHTING_THEMES } from '@/data/catalog';
import { HERO_REEL_FRAMES } from '@/data/heroReel';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { scrollToTarget, scrollToY } from '@/composables/useSmoothScroll';
import { LightingThemeId } from '@/types/stage';
import MobileStageHero from './MobileStageHero.vue';

gsap.registerPlugin(ScrollTrigger);

const props = defineProps<{
  revealed: boolean;
}>();

interface StageChapter {
  id: string;
  indexLabel: string;
  shortTitle: string;
  caption: string;
  image: string;
  alt: string;
  objectPosition: string;
  themeId: LightingThemeId;
  scrollRatio: number;
}

const STAGE_CHAPTERS: StageChapter[] = [
  {
    id: 'chapter-opening',
    indexLabel: '01',
    shortTitle: 'Mở màn Sân khấu',
    caption: 'Sân khấu thực tế · Par LED đuổi màu & 4 Moving Head Beam 295',
    image: '/assets/aistudio/2aOboRHpwtz760HTKCeWHSPmUdzszdIAGclZDK5I_d885939e.jpg',
    alt: 'Thi công thực tế giàn đèn Par LED đuổi màu và 4 đèn Moving Head Beam đánh tia qua lớp khói trong không gian rạp tiệc',
    objectPosition: '55% 36%',
    themeId: LightingThemeId.REFERENCE,
    scrollRatio: 0,
  },
  {
    id: 'chapter-audio',
    indexLabel: '02',
    shortTitle: 'Âm thanh Line Array',
    caption: 'Sự kiện ngoài trời · Loa Line Array, Sub đôi & Mixer MIDAS',
    image: '/assets/aistudio/2aOboRHpx9LfvkOvdQoSSfxCI2oQIn2IALCSrJBo_008f9731.jpg',
    alt: 'Hệ thống âm thanh Line Array, Sub đôi và bàn Mixer kỹ thuật số MIDAS tại sân khấu sự kiện thực tế',
    objectPosition: '50% 45%',
    themeId: LightingThemeId.CORPORATE,
    scrollRatio: 0.34,
  },
  {
    id: 'chapter-lighting',
    indexLabel: '03',
    shortTitle: 'Ánh sáng & Hiệu ứng',
    caption: 'Lễ Tân Hôn thực tế · Moving Head Beam SVT & Par LED DMX MA2',
    image: '/assets/aistudio/2aOboRHpxN3RKnXBAcxsymq5xEYuTDGpiey62nxY_f687b8c4.jpg',
    alt: 'Sân khấu tiệc cưới với đèn Moving Head Beam SVT và hệ thống ánh sáng rạp tiệc lập trình DMX',
    objectPosition: '54% 40%',
    themeId: LightingThemeId.WEDDING,
    scrollRatio: 0.67,
  },
  {
    id: 'chapter-ops',
    indexLabel: '04',
    shortTitle: 'Nghệ sĩ & Vận hành',
    caption: 'Phiên Chợ 5G MobiFone · Đồng hành cùng Nghệ sĩ khách mời & Vận hành trọn gói',
    image: '/assets/aistudio/2aOboRHpx7T1n11uB6GVoaHbwU9MDbABMFJh4AvQ_2e6ef6b6.jpg',
    alt: 'Đội ngũ Lâm Thức Sound & Light đồng hành trực tiếp cùng nghệ sĩ Ngô Kiến Huy tại sự kiện 5G MobiFone',
    objectPosition: '50% 25%',
    themeId: LightingThemeId.BIRTHDAY,
    scrollRatio: 0.98,
  },
];

const { activeLightingThemeId, activeLightingTheme, setLightingTheme } = useQuoteEstimator();

const desktopRunwayRef = ref<HTMLElement | null>(null);
const stageFrameRef = ref<HTMLElement | null>(null);

const scene1Ref = ref<HTMLElement | null>(null);
const scene2Ref = ref<HTMLElement | null>(null);
const scene3Ref = ref<HTMLElement | null>(null);
const scene4Ref = ref<HTMLElement | null>(null);

const act1Ref = ref<HTMLElement | null>(null);
const act2Ref = ref<HTMLElement | null>(null);
const act3Ref = ref<HTMLElement | null>(null);
const act4Ref = ref<HTMLElement | null>(null);

const scrollProgress = ref(0);
const isStageInView = ref(true);
const reducedMotion = ref(false);

const themeMoodOverlay = computed(() => {
  if (activeLightingThemeId.value === LightingThemeId.REFERENCE) {
    return null;
  }
  return activeLightingTheme.value.ambientTint;
});

const activeFrameIndex = computed(() => {
  const total = HERO_REEL_FRAMES.length;
  return Math.min(total - 1, Math.floor(scrollProgress.value * total));
});

const activeFrame = computed(() => HERO_REEL_FRAMES[activeFrameIndex.value] ?? HERO_REEL_FRAMES[0]);

const currentChapterIndex = computed(() => activeFrame.value.chapterIndex + 1);

const currentChapter = computed(() => {
  return STAGE_CHAPTERS[currentChapterIndex.value - 1] ?? STAGE_CHAPTERS[0];
});

function jumpToFrame(frameIdx: number): void {
  const runway = desktopRunwayRef.value;
  if (!runway) return;
  const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
  const ratio = frameIdx / HERO_REEL_FRAMES.length + 0.01;
  scrollToY(runway.offsetTop + maxScroll * Math.min(0.99, ratio), 0.75);
}

function selectTheme(themeId: LightingThemeId): void {
  setLightingTheme(themeId);
  if (reducedMotion.value) return;
  const idx = STAGE_CHAPTERS.findIndex((c) => c.themeId === themeId);
  if (idx >= 0) {
    jumpToChapter(idx);
  }
}

function jumpToChapter(chapterIdx: number): void {
  const runway = desktopRunwayRef.value;
  if (!runway) return;
  const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
  const ratio = STAGE_CHAPTERS[chapterIdx]?.scrollRatio ?? 0;
  const top = runway.offsetTop + maxScroll * ratio;
  scrollToY(top, 0.95);
}

let gsapCtx: gsap.Context | null = null;
let gsapMm: gsap.MatchMedia | null = null;

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!desktopRunwayRef.value) return;

  gsapMm = gsap.matchMedia();

  // Desktop & Laptop (>= 1024px): Apple-style Framed 3D Stage + Asymmetric Callouts
  gsapMm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    gsapCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: desktopRunwayRef.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.75,
          onUpdate: (self) => {
            scrollProgress.value = self.progress;
          },
          onEnter: () => {
            isStageInView.value = true;
          },
          onEnterBack: () => {
            isStageInView.value = true;
          },
          onLeave: () => {
            isStageInView.value = false;
          },
          onLeaveBack: () => {
            isStageInView.value = true;
          },
        },
      });

      // Stage Frame choreography: Starts right-of-center (Act 1 Left) -> glides Left (Act 2 Right) -> glides Right (Act 3 Left) -> glides Left (Act 4 Right)
      tl.fromTo(
        stageFrameRef.value,
        { xPercent: 18, scale: 0.96, rotateY: -6 },
        { xPercent: -18, scale: 1.0, rotateY: 6, duration: 0.28, ease: 'power1.inOut' },
        0.12
      )
        .to(
          stageFrameRef.value,
          { xPercent: 18, scale: 0.98, rotateY: -5, duration: 0.28, ease: 'power1.inOut' },
          0.46
        )
        .to(
          stageFrameRef.value,
          { xPercent: -16, scale: 1.02, rotateY: 5, duration: 0.24, ease: 'power1.inOut' },
          0.74
        );

      // Scene 1 -> 2 -> 3 -> 4 cross-dissolve inside the framed stage
      tl.to(act1Ref.value, { opacity: 0, y: -28, duration: 0.14, ease: 'power1.in' }, 0.12)
        .fromTo(
          scene2Ref.value,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1.0, duration: 0.16, ease: 'none' },
          0.2
        )
        .fromTo(
          act2Ref.value,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.13, ease: 'power2.out' },
          0.26
        )
        .to(act2Ref.value, { opacity: 0, y: -24, duration: 0.12, ease: 'power1.in' }, 0.45)

        .fromTo(
          scene3Ref.value,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1.0, duration: 0.16, ease: 'none' },
          0.5
        )
        .fromTo(
          act3Ref.value,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.13, ease: 'power2.out' },
          0.56
        )
        .to(act3Ref.value, { opacity: 0, y: -24, duration: 0.12, ease: 'power1.in' }, 0.74)

        .fromTo(
          scene4Ref.value,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1.0, duration: 0.16, ease: 'none' },
          0.78
        )
        .fromTo(
          act4Ref.value,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' },
          0.84
        );
    }, desktopRunwayRef.value ?? undefined);
  });
});

onUnmounted(() => {
  gsapCtx?.revert();
  gsapMm?.revert();
});
</script>

<template>
  <section
    id="hero"
    class="relative bg-transparent"
    aria-label="Không gian sân khấu âm thanh ánh sáng thực tế Lâm Thức Sound & Light"
  >
    <!-- DEDICATED TABLET & MOBILE FRAMED SCROLLYTELLING (< 1024px) -->
    <div class="block lg:hidden">
      <MobileStageHero :revealed="props.revealed" />
    </div>

    <!-- DEDICATED DESKTOP APPLE-STYLE FRAMED STAGE (>= 1024px) -->
    <div
      ref="desktopRunwayRef"
      class="hidden lg:block relative bg-transparent"
      :class="reducedMotion ? 'min-h-screen' : 'h-[420vh]'"
    >
      <!-- VERTICAL SCROLL PAGINATION (Fixed Right Edge) -->
      <nav
        v-if="!reducedMotion"
        aria-label="Điều hướng chương sân khấu"
        class="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 transition-opacity duration-300 lg:flex"
        :class="props.revealed && isStageInView ? 'opacity-100' : 'pointer-events-none opacity-0'"
      >
        <div class="obsidian-glass flex flex-col items-center gap-3 rounded-full px-2.5 py-4">
          <span class="font-mono text-[11px] font-semibold tracking-wider text-[#F59E0B] tabular-nums">
            0{{ currentChapterIndex }}
          </span>

          <div class="relative flex flex-col items-center gap-2.5 py-1">
            <button
              v-for="(chapter, idx) in STAGE_CHAPTERS"
              :key="chapter.id"
              type="button"
              :aria-label="`Chương ${chapter.indexLabel}: ${chapter.shortTitle}`"
              :aria-current="currentChapterIndex === idx + 1 ? 'step' : undefined"
              class="group relative flex h-5 w-5 items-center justify-center cursor-pointer"
              @click="jumpToChapter(idx)"
            >
              <span
                class="pointer-events-none absolute right-8 whitespace-nowrap rounded-md border border-white/10 bg-[#09090B]/95 px-2.5 py-1 text-[11px] font-medium text-[#F5F5F5] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              >
                {{ chapter.indexLabel }} · {{ chapter.shortTitle }}
              </span>

              <span
                class="block rounded-full transition-all duration-300"
                :class="
                  currentChapterIndex === idx + 1
                    ? 'h-5 w-1.5 bg-[#F59E0B] shadow-[0_0_12px_rgba(245,158,11,0.75)]'
                    : 'h-1.5 w-1.5 bg-white/35 group-hover:bg-white/75'
                "
              />
            </button>
          </div>

          <span class="font-mono text-[10px] text-[#A1A1AA] tabular-nums">
            04
          </span>
        </div>
      </nav>

      <!-- STICKY STAGE -->
      <div
        class="sticky top-0 h-screen w-full overflow-hidden bg-transparent transition-opacity duration-700"
        :class="props.revealed ? 'opacity-100' : 'opacity-0'"
      >
        <!-- Deep Architectural Backdrop & Ambient Gold Lighting -->
        <div
          class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_42%,rgba(245,158,11,0.12)_0%,rgba(17,17,20,0.4)_48%,#09090B_85%)]"
          aria-hidden="true"
        />
        <div
          v-if="themeMoodOverlay"
          class="pointer-events-none absolute inset-0 transition-colors duration-500 mix-blend-screen"
          :style="{
            background: `radial-gradient(ellipse 60% 50% at 50% 45%, ${themeMoodOverlay} 0%, transparent 78%)`,
          }"
          aria-hidden="true"
        />

        <!-- FOREGROUND LAYOUT CONTAINER -->
        <div class="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-between px-8 pb-7 pt-24 pr-20">
          <!-- Top Status Strip -->
          <div class="flex items-center justify-between gap-4">
            <div class="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#111114]/80 px-3.5 py-1.5 text-xs text-[#F5F5F5]/90 backdrop-blur-md">
              <span class="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              <span class="font-medium text-[#F59E0B]">Ảnh thi công thực tế</span>
              <span class="text-white/30" aria-hidden="true">·</span>
              <span>{{ currentChapter.caption }}</span>
            </div>

            <div class="font-mono text-xs tracking-wider text-[#A1A1AA] tabular-nums">
              CHƯƠNG <span class="font-semibold text-[#F59E0B]">{{ currentChapter.indexLabel }}</span> / 04
            </div>
          </div>

          <!-- CENTER STAGE: 3D FRAMED SHOWCASE + ASYMMETRIC CALLOUTS -->
          <div class="relative flex flex-1 items-center justify-center py-4 [perspective:1400px]">
            <!-- FLOATING FRAMED STAGE (12-Photo Reel Gliding Left / Right with Subtle 3D Tilt) -->
            <div
              ref="stageFrameRef"
              class="relative h-[58vh] w-[54%] max-w-[680px] overflow-hidden rounded-3xl border border-white/15 bg-[#111114] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.95),0_0_0_1px_rgba(245,158,11,0.18)] will-change-transform"
              style="transform: translateX(18%) scale(0.96) rotateY(-6deg)"
            >
              <img
                v-for="(frame, idx) in HERO_REEL_FRAMES"
                :key="frame.id"
                :src="frame.image"
                :alt="frame.alt"
                referrerpolicy="no-referrer"
                decoding="async"
                class="absolute inset-0 h-full w-full object-cover transition-all duration-300 ease-out will-change-transform select-none"
                :style="{
                  objectPosition: frame.objectPosition,
                  opacity: activeFrameIndex === idx ? 1 : 0,
                  transform: activeFrameIndex === idx ? 'scale(1.02)' : 'scale(1.07)',
                }"
              />

              <!-- Subtle inner specular rim -->
              <div
                class="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
                aria-hidden="true"
              />

              <!-- Bottom 12-Photo Reel Caption & Interactive Scrub Bar -->
              <div class="absolute inset-x-4 bottom-4 z-10 flex flex-col gap-2">
                <div class="flex items-center justify-between gap-3">
                  <div class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090B]/85 px-3 py-1 text-xs font-medium text-[#F5F5F5] backdrop-blur-md">
                    <span class="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                    <span>{{ activeFrame.caption }}</span>
                  </div>
                  <span class="rounded-full border border-white/15 bg-[#09090B]/85 px-3 py-1 font-mono text-xs font-semibold text-[#F59E0B] tabular-nums backdrop-blur-md">
                    {{ String(activeFrameIndex + 1).padStart(2, '0') }} / {{ HERO_REEL_FRAMES.length }}
                  </span>
                </div>
                <div class="flex items-center gap-1">
                  <button
                    v-for="(frame, idx) in HERO_REEL_FRAMES"
                    :key="`desk-bar-${frame.id}`"
                    type="button"
                    :aria-label="`Xem ảnh ${idx + 1}: ${frame.caption}`"
                    class="h-1 flex-1 rounded-full transition-colors duration-200 cursor-pointer"
                    :class="activeFrameIndex === idx ? 'bg-[#F59E0B]' : 'bg-white/25 hover:bg-white/50'"
                    @click="jumpToFrame(idx)"
                  />
                </div>
              </div>
            </div>

            <!-- CHAPTER 1 (Left): Hero Opening -->
            <div
              ref="act1Ref"
              class="absolute left-0 max-w-[460px]"
              :class="{ 'pointer-events-none': !reducedMotion && scrollProgress > 0.22 }"
            >
              <p class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F59E0B]">
                <Sparkles class="h-3.5 w-3.5" />
                <span>Âm thanh &amp; ánh sáng sự kiện trọn gói</span>
              </p>
              <h1
                class="mt-3 text-[clamp(2.25rem,3.6vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#F5F5F5]"
              >
                Ánh sáng định hình không gian, âm thanh dẫn dắt cảm xúc
              </h1>
              <p class="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                Thi công trực tiếp giàn đèn Par LED đuổi màu, 4 đèn Moving Head Beam 295, loa Line Array LC.AUDIO và bàn Mixer kỹ thuật số MIDAS cho tiệc cưới, sinh nhật và sự kiện.
              </p>

              <div class="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  class="inline-flex h-11 items-center gap-2 rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#09090B] transition-colors duration-150 hover:bg-[#D97706] whitespace-nowrap cursor-pointer"
                  @click="scrollToTarget('#packages')"
                >
                  <span>Dự toán chi phí ngay</span>
                  <ArrowRight class="h-4 w-4" />
                </button>

                <button
                  type="button"
                  class="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#111114] px-4 text-sm font-medium text-[#F5F5F5] transition-colors duration-150 hover:border-[#F59E0B]/50 hover:bg-[#18181B] whitespace-nowrap cursor-pointer"
                  @click="scrollToTarget('#projects')"
                >
                  <span>Xem công trình thực tế</span>
                </button>
              </div>
            </div>

            <!-- CHAPTER 2 (Right - Opposite to Left-shifted Frame) -->
            <div
              v-if="!reducedMotion"
              ref="act2Ref"
              class="obsidian-glass absolute right-0 max-w-[430px] rounded-2xl p-6 opacity-0 will-change-transform"
              :class="{ 'pointer-events-none': scrollProgress < 0.22 || scrollProgress > 0.52 }"
            >
              <p class="font-mono text-xs font-medium tracking-wider text-[#F59E0B]">
                02 / 04 · HỆ THỐNG ÂM THANH LINE ARRAY
              </p>
              <h2 class="mt-2 text-2xl font-semibold leading-snug text-[#F5F5F5]">
                Loa Line Array, Sub đôi &amp; Mixer kỹ thuật số MIDAS
              </h2>
              <p class="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                Phủ âm sạch, chắc tiếng, chống hú tự động cho từ tiệc gia đình 15 bàn đến sân khấu ngoài trời 500–600 khách.
              </p>
              <div class="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <div class="text-[#A1A1AA]">Công suất</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">3.2–8kW</div>
                </div>
                <div>
                  <div class="text-[#A1A1AA]">Bàn trộn</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">MIDAS M32</div>
                </div>
                <div>
                  <div class="text-[#A1A1AA]">Micro UHF</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">04 Tay</div>
                </div>
              </div>
            </div>

            <!-- CHAPTER 3 (Left - Opposite to Right-shifted Frame) -->
            <div
              v-if="!reducedMotion"
              ref="act3Ref"
              class="obsidian-glass absolute left-0 max-w-[430px] rounded-2xl p-6 opacity-0 will-change-transform"
              :class="{ 'pointer-events-none': scrollProgress < 0.52 || scrollProgress > 0.8 }"
            >
              <p class="font-mono text-xs font-medium tracking-wider text-[#F59E0B]">
                03 / 04 · ÁNH SÁNG &amp; HIỆU ỨNG SÂN KHẤU
              </p>
              <h2 class="mt-2 text-2xl font-semibold leading-snug text-[#F5F5F5]">
                Moving Head Beam SVT &amp; Par LED đánh nền chuẩn lễ đài
              </h2>
              <p class="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                Đánh sáng tôn da tự nhiên khi quay chụp, kết hợp luồng tia Beam sắc nét qua lớp khói mỏng và lập trình cảnh sáng trực tiếp trên bàn DMX MA2.
              </p>
              <div class="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <div class="text-[#A1A1AA]">Đánh nền</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">6–8 Par LED</div>
                </div>
                <div>
                  <div class="text-[#A1A1AA]">Quét tia</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">04 Beam 295</div>
                </div>
                <div>
                  <div class="text-[#A1A1AA]">Điều khiển</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">MA2 DMX</div>
                </div>
              </div>
            </div>

            <!-- CHAPTER 4 (Right - Opposite to Left-shifted Frame) -->
            <div
              v-if="!reducedMotion"
              ref="act4Ref"
              class="obsidian-glass obsidian-gold-ring absolute right-0 max-w-[430px] rounded-2xl p-6 opacity-0 will-change-transform"
              :class="{ 'pointer-events-none': scrollProgress < 0.8 }"
            >
              <p class="font-mono text-xs font-medium tracking-wider text-[#F59E0B]">
                04 / 04 · CAM KẾT VẬN HÀNH TRỌN GÓI
              </p>
              <h2 class="mt-2 text-2xl font-semibold leading-snug text-[#F5F5F5]">
                Lắp đặt đúng giờ · Kỹ thuật viên trực bàn xuyên suốt
              </h2>
              <ul class="mt-3 space-y-2 text-sm text-[#D4D4D8]">
                <li class="flex items-center gap-2">
                  <CheckCircle2 class="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>Hoàn thiện lắp đặt &amp; test âm trước giờ đón khách 3 tiếng</span>
                </li>
                <li class="flex items-center gap-2">
                  <CheckCircle2 class="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>Báo giá minh bạch theo quy mô bàn tiệc, không phát sinh</span>
                </li>
              </ul>
              <div class="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div class="text-xs text-[#A1A1AA]">
                  Trọn gói từ
                  <div class="mt-0.5 font-mono text-base font-semibold text-[#F59E0B] tabular-nums">
                    6.800.000 ₫
                  </div>
                </div>
                <button
                  type="button"
                  class="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#F59E0B] px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] whitespace-nowrap cursor-pointer"
                  @click="scrollToTarget('#packages')"
                >
                  <span>Dự toán gói ngay</span>
                  <ArrowRight class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <!-- Bottom Interactive Scene & Mood Switcher Bar -->
          <div class="obsidian-glass flex items-center justify-between gap-3 rounded-xl px-4 py-2.5">
            <div class="flex items-center gap-2 overflow-x-auto">
              <span class="inline-flex items-center gap-1.5 pr-2 text-xs text-[#A1A1AA] whitespace-nowrap shrink-0">
                <SlidersHorizontal class="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Không gian sự kiện</span>
              </span>

              <div class="flex items-center gap-1.5" role="tablist" aria-label="Chọn bối cảnh sân khấu thực tế">
                <button
                  v-for="theme in LIGHTING_THEMES"
                  :key="theme.id"
                  type="button"
                  role="tab"
                  :aria-selected="activeLightingThemeId === theme.id"
                  class="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                  :class="
                    activeLightingThemeId === theme.id
                      ? 'bg-[#18181B] text-[#F5F5F5] border border-[#F59E0B]/60'
                      : 'text-[#A1A1AA] border border-transparent hover:bg-white/[0.05] hover:text-[#F5F5F5]'
                  "
                  @click="selectTheme(theme.id)"
                >
                  <span class="flex items-center gap-0.5" aria-hidden="true">
                    <span
                      v-for="(hex, cIdx) in theme.parSequence"
                      :key="cIdx"
                      class="h-2 w-2 rounded-full"
                      :style="{ backgroundColor: hex }"
                    />
                  </span>
                  <span>{{ theme.name }}</span>
                </button>
              </div>
            </div>

            <div class="flex items-center gap-3 shrink-0">
              <button
                type="button"
                class="inline-flex h-9 items-center gap-1.5 px-2 text-xs text-[#A1A1AA] transition-colors hover:text-[#F5F5F5] whitespace-nowrap cursor-pointer"
                @click="scrollToTarget('#services')"
              >
                <span>Cuộn khám phá</span>
                <ArrowDown class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
