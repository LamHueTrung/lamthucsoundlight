<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, SlidersHorizontal } from 'lucide-vue-next';
import { LIGHTING_THEMES } from '@/data/catalog';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { scrollToTarget } from '@/composables/useSmoothScroll';
import { LightingThemeId } from '@/types/stage';
import MobileStageHero from './MobileStageHero.vue';

gsap.registerPlugin(ScrollTrigger);

const props = defineProps<{
  revealed: boolean;
}>();

interface DesktopScene {
  id: string;
  indexLabel: string;
  caption: string;
  image: string;
  alt: string;
  objectPosition: string;
  themeId: LightingThemeId;
}

const DESKTOP_SCENES: DesktopScene[] = [
  {
    id: 'scene-rig',
    indexLabel: '01',
    caption: 'Sân khấu thực tế · Par LED đuổi màu & 4 Beam 295',
    image: '/assets/aistudio/2aOboRHpwtz760HTKCeWHSPmUdzszdIAGclZDK5I_d885939e.jpg',
    alt: 'Hình ảnh thi công thực tế giàn đèn Par LED đuổi màu và 4 đèn Moving Head Beam đánh tia qua lớp khói trong không gian rạp tiệc',
    objectPosition: '56% 36%',
    themeId: LightingThemeId.REFERENCE,
  },
  {
    id: 'scene-wedding',
    indexLabel: '02',
    caption: 'Lễ Tân Hôn thực tế · Moving Head Beam SVT & Par LED',
    image: '/assets/aistudio/2aOboRHpxN3RKnXBAcxsymq5xEYuTDGpiey62nxY_f687b8c4.jpg',
    alt: 'Hình ảnh thực tế sân khấu tiệc cưới Lễ Tân Hôn Phạm Duy và Lê Mơ với đèn Moving Head Beam SVT và hệ thống ánh sáng rạp tiệc',
    objectPosition: '54% 40%',
    themeId: LightingThemeId.WEDDING,
  },
  {
    id: 'scene-event',
    indexLabel: '03',
    caption: 'Sự kiện ngoài trời · Line Array, Sub đôi & Mixer MIDAS',
    image: '/assets/aistudio/2aOboRHpx9LfvkOvdQoSSfxCI2oQIn2IALCSrJBo_008f9731.jpg',
    alt: 'Hình ảnh thực tế hệ thống âm thanh Line Array, Sub đôi và đèn Moving Head Beam tại sân khấu sự kiện Phiên Chợ Kết Nối 5G MobiFone',
    objectPosition: '52% 44%',
    themeId: LightingThemeId.CORPORATE,
  },
];

const { activeLightingThemeId, activeLightingTheme, setLightingTheme } = useQuoteEstimator();

const desktopRunwayRef = ref<HTMLElement | null>(null);
const scene1Ref = ref<HTMLElement | null>(null);
const scene2Ref = ref<HTMLElement | null>(null);
const scene3Ref = ref<HTMLElement | null>(null);
const act1Ref = ref<HTMLElement | null>(null);
const act2Ref = ref<HTMLElement | null>(null);
const act3Ref = ref<HTMLElement | null>(null);

const scrollProgress = ref(0);
const reducedMotion = ref(false);

const themeMoodOverlay = computed(() => {
  if (activeLightingThemeId.value === LightingThemeId.REFERENCE) {
    return null;
  }
  return activeLightingTheme.value.ambientTint;
});

const currentActIndex = computed(() => {
  if (scrollProgress.value < 0.34) return 1;
  if (scrollProgress.value < 0.68) return 2;
  return 3;
});

const currentSceneCaption = computed(() => {
  return DESKTOP_SCENES[currentActIndex.value - 1]?.caption ?? DESKTOP_SCENES[0].caption;
});

function selectTheme(themeId: LightingThemeId): void {
  setLightingTheme(themeId);
  if (reducedMotion.value) return;
  if (themeId === LightingThemeId.REFERENCE || themeId === LightingThemeId.BIRTHDAY) {
    jumpToAct(0);
  } else if (themeId === LightingThemeId.WEDDING) {
    jumpToAct(1);
  } else if (themeId === LightingThemeId.CORPORATE) {
    jumpToAct(2);
  }
}

function jumpToAct(actIdx: number): void {
  const runway = desktopRunwayRef.value;
  if (!runway) return;
  const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
  const targets = [0, 0.5, 0.96];
  const ratio = targets[actIdx] ?? 0;
  const top = runway.offsetTop + maxScroll * ratio;
  window.scrollTo({ top, behavior: 'smooth' });
}

let gsapCtx: gsap.Context | null = null;
let gsapMm: gsap.MatchMedia | null = null;

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!desktopRunwayRef.value) return;

  gsapMm = gsap.matchMedia();

  // Desktop-only 3-Act Real-Photo Scrollytelling (zero conflict with MobileStageHero on < 768px)
  gsapMm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    gsapCtx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: desktopRunwayRef.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          onUpdate: (self) => {
            scrollProgress.value = self.progress;
          },
        },
      });

      // Gentle cinematic dolly on Scene 1 while scrolling out of Act 1
      tl.fromTo(
        scene1Ref.value,
        { scale: 1.02 },
        { scale: 1.1, duration: 0.42, ease: 'none' },
        0
      )
        .to(
          act1Ref.value,
          { opacity: 0, y: -22, duration: 0.18, ease: 'power1.in' },
          0.16
        )
        // Cross-dissolve into Real Photo 2 (Wedding Stage + Beam SVT)
        .fromTo(
          scene2Ref.value,
          { opacity: 0, scale: 1.07 },
          { opacity: 1, scale: 1.0, duration: 0.22, ease: 'none' },
          0.26
        )
        .to(
          scene2Ref.value,
          { scale: 1.06, duration: 0.24, ease: 'none' },
          0.48
        )
        .fromTo(
          act2Ref.value,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.16, ease: 'power1.out' },
          0.34
        )
        .to(
          act2Ref.value,
          { opacity: 0, y: -18, duration: 0.14, ease: 'power1.in' },
          0.58
        )
        // Cross-dissolve into Real Photo 3 (Outdoor Stage + Line Array + Subwoofers)
        .fromTo(
          scene3Ref.value,
          { opacity: 0, scale: 1.07 },
          { opacity: 1, scale: 1.0, duration: 0.22, ease: 'none' },
          0.62
        )
        .to(
          scene3Ref.value,
          { scale: 1.05, duration: 0.16, ease: 'none' },
          0.84
        )
        .fromTo(
          act3Ref.value,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.18, ease: 'power1.out' },
          0.70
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
    class="relative bg-[#050505]"
    aria-label="Không gian sân khấu âm thanh ánh sáng thực tế Lâm Thức Sound & Light"
  >
    <!-- DEDICATED MOBILE SCROLLYTELLING EXPERIENCE (< 768px) -->
    <div class="block md:hidden">
      <MobileStageHero :revealed="props.revealed" />
    </div>

    <!-- DEDICATED DESKTOP REAL-PHOTO 3-ACT SCROLLYTELLING (>= 768px) -->
    <div
      ref="desktopRunwayRef"
      class="hidden md:block relative bg-[#050505]"
      :class="reducedMotion ? 'min-h-screen' : 'h-[320vh]'"
    >
      <div
        class="sticky top-0 h-screen w-full overflow-hidden bg-[#050505] transition-opacity duration-700"
        :class="props.revealed ? 'opacity-100' : 'opacity-0'"
      >
        <!-- REAL PHOTOGRAPHIC SCENE STACK (3 Real Event Photographs Cross-Dissolving Smoothly) -->
        <div class="absolute inset-0 bg-[#050505]">
          <div
            class="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,#1a1618_0%,#0b0a0d_52%,#050505_100%)]"
            aria-hidden="true"
          />

          <!-- Scene 1: Real Banquet Stage Rig (8 Par LED + 4 Moving Head Beams + Haze) -->
          <div
            ref="scene1Ref"
            class="absolute inset-0 will-change-transform origin-center"
          >
            <img
              :src="DESKTOP_SCENES[0].image"
              :alt="DESKTOP_SCENES[0].alt"
              referrerpolicy="no-referrer"
              fetchpriority="high"
              decoding="async"
              class="h-full w-full object-cover select-none"
              :style="{ objectPosition: DESKTOP_SCENES[0].objectPosition }"
            />
          </div>

          <!-- Scene 2: Real Wedding Stage (Lễ Tân Hôn + SVT Moving Head Beams) -->
          <div
            v-if="!reducedMotion"
            ref="scene2Ref"
            class="absolute inset-0 opacity-0 will-change-transform origin-center"
          >
            <img
              :src="DESKTOP_SCENES[1].image"
              :alt="DESKTOP_SCENES[1].alt"
              referrerpolicy="no-referrer"
              loading="eager"
              decoding="async"
              class="h-full w-full object-cover select-none"
              :style="{ objectPosition: DESKTOP_SCENES[1].objectPosition }"
            />
          </div>

          <!-- Scene 3: Real Outdoor Event Stage (Line Array + Subwoofers + Moving Head Beams) -->
          <div
            v-if="!reducedMotion"
            ref="scene3Ref"
            class="absolute inset-0 opacity-0 will-change-transform origin-center"
          >
            <img
              :src="DESKTOP_SCENES[2].image"
              :alt="DESKTOP_SCENES[2].alt"
              referrerpolicy="no-referrer"
              loading="eager"
              decoding="async"
              class="h-full w-full object-cover select-none"
              :style="{ objectPosition: DESKTOP_SCENES[2].objectPosition }"
            />
          </div>

          <!-- Subtle Event Mood Color-Grading Tint -->
          <div
            v-if="themeMoodOverlay"
            class="pointer-events-none absolute inset-0 transition-colors duration-500 mix-blend-soft-light"
            :style="{
              background: `radial-gradient(ellipse 70% 60% at 68% 40%, ${themeMoodOverlay} 0%, transparent 80%)`,
            }"
            aria-hidden="true"
          />
        </div>

        <!-- Controlled Directional Scrims (Protects Left Editorial Copy While Keeping Real Photos Vivid) -->
        <div
          class="pointer-events-none absolute inset-0"
          style="
            background: linear-gradient(
              90deg,
              rgba(5, 5, 5, 0.92) 0%,
              rgba(5, 5, 5, 0.74) 30%,
              rgba(5, 5, 5, 0.28) 52%,
              rgba(5, 5, 5, 0.08) 72%
            );
          "
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#050505]/75 to-transparent"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050505]/92 via-[#050505]/35 to-transparent"
          aria-hidden="true"
        />

        <!-- FOREGROUND EDITORIAL CONTENT & INTERACTIVE SCENE CONSOLE -->
        <div class="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-between px-8 pb-7 pt-24">
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-2.5 text-xs text-[#F5F5F5]/85">
              <span class="font-medium text-[#F59E0B]">Ảnh thực tế</span>
              <span aria-hidden="true">·</span>
              <span>{{ currentSceneCaption }}</span>
            </div>

            <div
              v-if="!reducedMotion"
              class="ml-auto flex items-center gap-3 font-mono text-xs text-[#F5F5F5]/85 tabular-nums"
            >
              <div class="flex items-center gap-1.5">
                <button
                  v-for="(scene, idx) in DESKTOP_SCENES"
                  :key="scene.id"
                  type="button"
                  :aria-label="`Chuyển tới phân cảnh ${scene.indexLabel}`"
                  class="h-1.5 rounded-full transition-all duration-200 cursor-pointer"
                  :class="
                    currentActIndex === idx + 1
                      ? 'w-7 bg-[#F59E0B]'
                      : 'w-2 bg-white/30 hover:bg-white/60'
                  "
                  @click="jumpToAct(idx)"
                />
              </div>
              <span>0{{ currentActIndex }} / 03</span>
            </div>
          </div>

          <div class="relative flex flex-1 items-end pb-8">
            <!-- ACT 1: Main Editorial Hero Statement (Real Par LED & 4 Moving Head Beam Rig) -->
            <div
              ref="act1Ref"
              class="max-w-lg lg:max-w-xl"
              :class="{ 'pointer-events-none': !reducedMotion && scrollProgress > 0.3 }"
            >
              <p class="text-sm font-medium tracking-[0.14em] text-[#F59E0B]">
                Âm thanh & ánh sáng tiệc sự kiện trọn gói
              </p>
              <h1
                class="mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-[#F5F5F5]"
              >
                Ánh sáng định hình không gian, âm thanh dẫn dắt cảm xúc
              </h1>
              <p class="mt-4 max-w-md text-base leading-relaxed text-[#E4E4E7]/90">
                Thi công trực tiếp giàn đèn Par LED đuổi màu, 4 đèn Moving Head Beam 295, loa Line Array LC.AUDIO và bàn Mixer kỹ thuật số MIDAS cho tiệc cưới, sinh nhật và sự kiện.
              </p>

              <div class="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  class="inline-flex h-12 items-center gap-2 rounded-lg bg-[#F59E0B] px-6 text-sm font-semibold text-[#050505] transition-colors duration-150 hover:bg-[#D97706] whitespace-nowrap cursor-pointer"
                  @click="scrollToTarget('#packages')"
                >
                  <span>Dự toán chi phí ngay</span>
                  <ArrowRight class="h-4 w-4" />
                </button>

                <button
                  type="button"
                  class="inline-flex h-12 items-center gap-2 rounded-lg border border-white/20 bg-[#0C0C0E]/80 px-5 text-sm font-medium text-[#F5F5F5] backdrop-blur-md transition-colors duration-150 hover:border-white/35 hover:bg-[#16161A] whitespace-nowrap cursor-pointer"
                  @click="scrollToTarget('#projects')"
                >
                  <span>Xem công trình thực tế</span>
                </button>
              </div>
            </div>

            <!-- ACT 2: Real Wedding Stage & Moving Head Beam Spotlight -->
            <div
              v-if="!reducedMotion"
              ref="act2Ref"
              class="obsidian-glass absolute bottom-5 left-0 max-w-md rounded-xl p-6 opacity-0"
              :class="{ 'pointer-events-none': scrollProgress < 0.3 || scrollProgress > 0.68 }"
            >
              <p class="text-xs font-medium text-[#F59E0B]">02 · Tiệc Cưới & Hệ Thống Ánh Sáng Beam</p>
              <h2 class="mt-2 text-2xl font-semibold text-[#F5F5F5]">
                Moving Head Beam SVT & Par LED đánh nền chuẩn lễ đài
              </h2>
              <p class="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                Thi công thực tế tại không gian rạp lụa cưới hỏi với dàn đèn Par LED đồng bộ, đèn Beam tạo luồng tia nổi khối qua màn khói nhẹ và bàn điều khiển DMX MA2 trực tiếp.
              </p>
              <div class="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <div class="text-[#A1A1AA]">Đánh nền</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">6–8 Par LED</div>
                </div>
                <div>
                  <div class="text-[#A1A1AA]">Đèn quét tia</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">04 Beam 295</div>
                </div>
                <div>
                  <div class="text-[#A1A1AA]">Điều khiển</div>
                  <div class="mt-1 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">MA2 DMX</div>
                </div>
              </div>
            </div>

            <!-- ACT 3: Real Outdoor Stage, Line Array & MIDAS Operations -->
            <div
              v-if="!reducedMotion"
              ref="act3Ref"
              class="obsidian-glass absolute bottom-5 left-0 max-w-md rounded-xl p-6 opacity-0"
              :class="{ 'pointer-events-none': scrollProgress < 0.64 }"
            >
              <p class="text-xs font-medium text-[#F59E0B]">03 · Âm Thanh Line Array & Vận Hành Thực Tế</p>
              <h2 class="mt-2 text-2xl font-semibold text-[#F5F5F5]">
                Hệ loa Line Array, Sub đôi & bàn Mixer kỹ thuật số MIDAS
              </h2>
              <p class="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                Phủ âm sạch, chắc tiếng cho từ tiệc gia đình đến sân khấu ngoài trời 500–600 khách. Đội ngũ kỹ thuật viên Lâm Thức trực bàn MIDAS & MA2 xuyên suốt chương trình.
              </p>
              <div class="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div class="text-xs text-[#A1A1AA]">
                  Cấu hình trọn gói từ
                  <span class="ml-1 font-mono text-sm font-semibold text-[#F59E0B] tabular-nums">
                    6.800.000 ₫
                  </span>
                </div>
                <button
                  type="button"
                  class="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#F59E0B] px-4 text-xs font-semibold text-[#050505] transition-colors hover:bg-[#D97706] whitespace-nowrap cursor-pointer"
                  @click="scrollToTarget('#packages')"
                >
                  <span>Dự toán gói này</span>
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
                      ? 'bg-[#16161A] text-[#F5F5F5] border border-[#F59E0B]/60'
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
