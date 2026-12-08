<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, PhoneCall, Sparkles } from 'lucide-vue-next';
import { scrollToTarget, scrollToY } from '@/composables/useSmoothScroll';
import { HERO_REEL_FRAMES } from '@/data/heroReel';

gsap.registerPlugin(ScrollTrigger);

const props = defineProps<{
  revealed: boolean;
}>();

interface MobileFramedChapter {
  id: string;
  indexLabel: string;
  tag: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  objectPosition: string;
  specs: { label: string; value: string }[];
  ctaLabel: string;
  ctaTarget: string;
  scrollRatio: number;
}

const CHAPTERS: MobileFramedChapter[] = [
  {
    id: 'm-opening',
    indexLabel: '01',
    tag: 'SÂN KHẤU & ÁNH SÁNG',
    title: 'Giàn Par LED đuổi màu & 4 Moving Head Beam 295',
    description:
      'Tạo luồng tia sắc nét, nổi khối không gian sân khấu và đồng bộ cảnh sáng theo từng khoảnh khắc sự kiện.',
    image: '/assets/aistudio/2aOboRHpwtz760HTKCeWHSPmUdzszdIAGclZDK5I_d885939e.jpg',
    alt: 'Giàn đèn Par LED đuổi màu và 4 đèn Moving Head Beam 295 thực tế',
    objectPosition: '50% 35%',
    specs: [
      { label: 'Đèn nền', value: '6–8 Par LED' },
      { label: 'Quét tia', value: '04 Beam 295' },
    ],
    ctaLabel: 'Dự toán chi phí ngay',
    ctaTarget: '#packages',
    scrollRatio: 0,
  },
  {
    id: 'm-audio',
    indexLabel: '02',
    tag: 'ÂM THANH LINE ARRAY',
    title: 'Loa Line Array LC.AUDIO & Mixer số MIDAS',
    description:
      'Phủ âm dày, giọng MC trong rõ, chống hú tự động cho tiệc gia đình đến sân khấu ngoài trời 500–600 khách.',
    image: '/assets/aistudio/2aOboRHpx9LfvkOvdQoSSfxCI2oQIn2IALCSrJBo_008f9731.jpg',
    alt: 'Hệ thống loa Line Array, Sub đôi và bàn Mixer kỹ thuật số MIDAS',
    objectPosition: '50% 50%',
    specs: [
      { label: 'Công suất', value: '3.2–8kW RMS' },
      { label: 'Bàn trộn', value: 'MIDAS Digital' },
    ],
    ctaLabel: 'Xem cấu hình âm thanh',
    ctaTarget: '#services',
    scrollRatio: 0.34,
  },
  {
    id: 'm-wedding',
    indexLabel: '03',
    tag: 'TIỆC CƯỚI & LỄ ĐÀI',
    title: 'Moving Head Beam SVT tôn da chuẩn quay chụp',
    description:
      'Ánh sáng lễ đài cân chỉnh chuẩn nhiệt độ màu giúp ảnh và video tiệc cưới trong trẻo, sang trọng.',
    image: '/assets/aistudio/2aOboRHpxN3RKnXBAcxsymq5xEYuTDGpiey62nxY_f687b8c4.jpg',
    alt: 'Sân khấu tiệc cưới với đèn Moving Head Beam SVT và Par LED',
    objectPosition: '50% 45%',
    specs: [
      { label: 'Điều khiển', value: 'DMX MA2' },
      { label: 'Hiệu ứng', value: 'Khói mỏng' },
    ],
    ctaLabel: 'Xem công trình cưới hỏi',
    ctaTarget: '#projects',
    scrollRatio: 0.67,
  },
  {
    id: 'm-ops',
    indexLabel: '04',
    tag: 'NGHỆ SĨ & VẬN HÀNH',
    title: 'Đồng hành cùng Nghệ sĩ · Kỹ thuật viên trực bàn 100%',
    description:
      'Được tin chọn tại các sự kiện lớn như Phiên Chợ 5G MobiFone cùng nghệ sĩ Ngô Kiến Huy. Lắp đặt trước 3 tiếng, trọn gói từ 6.800.000 ₫.',
    image: '/assets/aistudio/2aOboRHpx7T1n11uB6GVoaHbwU9MDbABMFJh4AvQ_2e6ef6b6.jpg',
    alt: 'Đội ngũ Lâm Thức Sound & Light đồng hành cùng nghệ sĩ Ngô Kiến Huy tại sự kiện thực tế',
    objectPosition: '50% 25%',
    specs: [
      { label: 'Trọn gói từ', value: '6.800.000 ₫' },
      { label: 'Trực bàn', value: 'Xuyên suốt' },
    ],
    ctaLabel: 'Nhận báo giá nhanh',
    ctaTarget: '#packages',
    scrollRatio: 0.98,
  },
];

const runwayRef = ref<HTMLElement | null>(null);
const scrollProgress = ref(0);
const reducedMotion = ref(false);

const activeFrameIndex = computed(() => {
  const total = HERO_REEL_FRAMES.length;
  return Math.min(total - 1, Math.floor(scrollProgress.value * total));
});

const activeFrame = computed(() => HERO_REEL_FRAMES[activeFrameIndex.value] ?? HERO_REEL_FRAMES[0]);

const activeIndex = computed(() => activeFrame.value.chapterIndex);

const activeChapter = computed(() => CHAPTERS[activeIndex.value] ?? CHAPTERS[0]);

function jumpToFrame(frameIdx: number): void {
  const runway = runwayRef.value;
  if (!runway) return;
  const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
  const ratio = frameIdx / HERO_REEL_FRAMES.length + 0.01;
  scrollToY(runway.offsetTop + maxScroll * Math.min(0.99, ratio), 0.65);
}

function jumpToChapter(idx: number): void {
  const runway = runwayRef.value;
  if (!runway) return;
  const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
  const ratio = CHAPTERS[idx]?.scrollRatio ?? 0;
  scrollToY(runway.offsetTop + maxScroll * ratio, 0.75);
}

let st: ScrollTrigger | null = null;

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!runwayRef.value || reducedMotion.value) return;

  st = ScrollTrigger.create({
    trigger: runwayRef.value,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      scrollProgress.value = self.progress;
    },
  });
});

onUnmounted(() => {
  st?.kill();
  st = null;
});
</script>

<template>
  <div
    ref="runwayRef"
    class="relative bg-transparent"
    :class="reducedMotion ? 'min-h-screen' : 'h-[300vh]'"
  >
    <div
      class="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-transparent px-4 pb-5 pt-20 transition-opacity duration-500"
      :class="props.revealed ? 'opacity-100' : 'opacity-0'"
    >
      <!-- Subtle Ambient Gold Glow Behind Stage Frame -->
      <div
        class="pointer-events-none absolute inset-x-0 top-16 h-64 bg-[radial-gradient(ellipse_at_50%_40%,rgba(245,158,11,0.18)_0%,rgba(9,9,11,0)_72%)]"
        aria-hidden="true"
      />

      <!-- Top Chapter Header & Progress -->
      <div class="relative z-10 flex items-center justify-between gap-3">
        <div class="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#F59E0B]">
          <Sparkles class="h-3.5 w-3.5" />
          <span>{{ activeChapter.tag }}</span>
        </div>

        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1.5">
            <button
              v-for="(ch, idx) in CHAPTERS"
              :key="ch.id"
              type="button"
              :aria-label="`Chương ${ch.indexLabel}`"
              class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
              :class="activeIndex === idx ? 'w-5 bg-[#F59E0B]' : 'w-1.5 bg-white/25'"
              @click="jumpToChapter(idx)"
            />
          </div>
          <span class="font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums">
            {{ activeChapter.indexLabel }} / 04
          </span>
        </div>
      </div>

      <!-- UPPER HALF: FRAMED CINEMATIC 12-PHOTO STAGE REEL (Zero Text Overlap) -->
      <div class="relative z-10 mt-3 w-full flex-1 min-h-0">
        <div
          class="relative h-full w-full overflow-hidden rounded-2xl border border-white/15 bg-[#111114] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)]"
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
          <!-- Subtle inner top rim highlight -->
          <div
            class="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
            aria-hidden="true"
          />
          <!-- Bottom Reel Caption & 12-Frame Counter -->
          <div
            class="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2"
          >
            <div
              class="inline-flex max-w-[76%] items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B]/85 px-2.5 py-1 text-[10px] font-medium text-[#F5F5F5]"
            >
              <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
              <span class="truncate">{{ activeFrame.caption }}</span>
            </div>
            <span
              class="rounded-full border border-white/15 bg-[#09090B]/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F59E0B] tabular-nums"
            >
              {{ String(activeFrameIndex + 1).padStart(2, '0') }} / {{ HERO_REEL_FRAMES.length }}
            </span>
          </div>
        </div>

        <!-- 12-Photo Mini Scrub Strip -->
        <div class="mt-2 flex items-center gap-1 px-0.5">
          <button
            v-for="(frame, idx) in HERO_REEL_FRAMES"
            :key="`bar-${frame.id}`"
            type="button"
            :aria-label="`Xem ảnh ${idx + 1}: ${frame.caption}`"
            class="h-1 flex-1 rounded-full transition-colors duration-200 cursor-pointer"
            :class="activeFrameIndex === idx ? 'bg-[#F59E0B]' : 'bg-white/20'"
            @click="jumpToFrame(idx)"
          />
        </div>
      </div>

      <!-- LOWER HALF: CLEAN FEATURE CALLOUT CARD -->
      <div class="relative z-10 mt-3.5 rounded-2xl border border-white/10 bg-[#111114]/95 p-4">
        <h1 class="text-lg font-semibold leading-snug tracking-tight text-[#F5F5F5]">
          {{ activeChapter.title }}
        </h1>
        <p class="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
          {{ activeChapter.description }}
        </p>

        <div class="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3">
          <div
            v-for="spec in activeChapter.specs"
            :key="spec.label"
            class="rounded-lg bg-white/[0.03] px-2.5 py-1.5"
          >
            <div class="text-[10px] text-[#A1A1AA]">{{ spec.label }}</div>
            <div class="mt-0.5 font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums">
              {{ spec.value }}
            </div>
          </div>
        </div>

        <div class="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#F59E0B] px-4 text-xs font-semibold text-[#09090B] transition-colors active:bg-[#D97706] cursor-pointer"
            @click="scrollToTarget(activeChapter.ctaTarget)"
          >
            <span>{{ activeChapter.ctaLabel }}</span>
            <ArrowRight class="h-3.5 w-3.5" />
          </button>

          <a
            href="tel:0769373467"
            class="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#18181B] px-3.5 text-xs font-medium text-[#F5F5F5]"
          >
            <PhoneCall class="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>Gọi ngay</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
