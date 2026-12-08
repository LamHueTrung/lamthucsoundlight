<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';

const emit = defineEmits<{
  complete: [];
}>();

const CRITICAL_STAGE_ASSETS = [
  '/assets/aistudio/2aOboRHpwtz760HTKCeWHSPmUdzszdIAGclZDK5I_d885939e.jpg',
  '/assets/aistudio/2aOboRHpx9LfvkOvdQoSSfxCI2oQIn2IALCSrJBo_008f9731.jpg',
  '/assets/aistudio/2aOboRHpxN3RKnXBAcxsymq5xEYuTDGpiey62nxY_f687b8c4.jpg',
  '/assets/aistudio/2aOboRHpx7T1n11uB6GVoaHbwU9MDbABMFJh4AvQ_2e6ef6b6.jpg',
];

const visible = ref(true);
const progress = ref(0);
const statusLabel = ref('ĐANG KHỞI TẠO HỆ THỐNG ÁNH SÁNG');
const containerRef = ref<HTMLElement | null>(null);
const beamRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);

let ctx: gsap.Context | null = null;
let finished = false;
let safetyTimer: number | null = null;
const progressTweenState = { value: 0 };

function finishPreloader(immediate = false): void {
  if (finished) return;
  finished = true;

  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
    safetyTimer = null;
  }

  if (immediate || !containerRef.value) {
    visible.value = false;
    emit('complete');
    return;
  }

  gsap.to(containerRef.value, {
    opacity: 0,
    duration: 0.45,
    ease: 'power2.out',
    onComplete: () => {
      visible.value = false;
      emit('complete');
    },
  });
}

function animateToPercent(targetPercent: number, onDone?: () => void): void {
  gsap.to(progressTweenState, {
    value: targetPercent,
    duration: 0.35,
    ease: 'power2.out',
    overwrite: 'auto',
    onUpdate: () => {
      const rounded = Math.round(progressTweenState.value);
      progress.value = rounded;
      if (beamRef.value) {
        beamRef.value.style.transform = `scaleX(${progressTweenState.value / 100})`;
      }
    },
    onComplete: onDone,
  });
}

function preloadCriticalAssets(): Promise<void> {
  const total = CRITICAL_STAGE_ASSETS.length;
  let loaded = 0;

  return new Promise((resolve) => {
    const onAssetSettled = () => {
      loaded += 1;
      const pct = Math.min(100, Math.round((loaded / total) * 100));
      if (pct >= 75) {
        statusLabel.value = 'ĐỒNG BỘ SÂN KHẤU & ÂM THANH';
      }
      animateToPercent(pct, () => {
        if (loaded >= total) {
          resolve();
        }
      });
    };

    CRITICAL_STAGE_ASSETS.forEach((src) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = onAssetSettled;
      img.onerror = onAssetSettled;
      img.src = src;
    });
  });
}

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    progress.value = 100;
    finishPreloader(true);
    return;
  }

  ctx = gsap.context(() => {
    gsap.fromTo(
      contentRef.value,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
    );
  }, containerRef.value ?? undefined);

  // Safety timeout so slow networks never stall the entrance
  safetyTimer = window.setTimeout(() => {
    animateToPercent(100, () => finishPreloader(false));
  }, 2800);

  const minDisplayDelay = new Promise<void>((r) => window.setTimeout(r, 650));

  Promise.all([preloadCriticalAssets(), minDisplayDelay]).then(() => {
    statusLabel.value = 'SẴN SÀNG TRÌNH DIỄN';
    animateToPercent(100, () => {
      window.setTimeout(() => finishPreloader(false), 140);
    });
  });
});

onUnmounted(() => {
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
  }
  ctx?.revert();
});
</script>

<template>
  <div
    v-if="visible"
    ref="containerRef"
    class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090B] px-6"
    role="status"
    aria-live="polite"
    aria-label="Đang tải tài nguyên sân khấu Lâm Thức Sound & Light"
  >
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(245,158,11,0.08)_0%,rgba(9,9,11,0)_62%)]"
      aria-hidden="true"
    />

    <div ref="contentRef" class="relative w-full max-w-md text-center">
      <p class="text-[11px] font-medium tracking-[0.28em] text-[#A1A1AA]">
        LÂM THỨC SOUND &amp; LIGHT
      </p>

      <div class="mt-5 flex justify-center">
        <img
          src="/assets/aistudio/4e3beb37ce934ecd1782_4db3626d.jpg"
          alt="Lâm Thức Sound & Light — 076.937.3467 - 087.963.5979"
          referrerpolicy="no-referrer"
          class="h-36 sm:h-44 w-auto object-contain mix-blend-lighten select-none"
        />
      </div>

      <div class="relative mt-8 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
        <div
          ref="beamRef"
          class="h-full w-full origin-left bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#FDE68A] will-change-transform"
          style="transform: scaleX(0)"
        />
      </div>

      <div class="mt-4 flex items-center justify-between text-xs text-[#A1A1AA]">
        <span class="tracking-[0.12em]">{{ statusLabel }}</span>
        <span class="font-mono text-sm font-semibold text-[#F59E0B] tabular-nums">
          {{ progress }}%
        </span>
      </div>

      <button
        type="button"
        class="mt-8 inline-flex items-center justify-center px-4 py-2 text-xs text-[#A1A1AA] transition-colors hover:text-[#F5F5F5] cursor-pointer"
        @click="finishPreloader(false)"
      >
        Bỏ qua
      </button>
    </div>
  </div>
</template>
