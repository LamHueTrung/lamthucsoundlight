<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';

const emit = defineEmits<{
  complete: [];
}>();

const visible = ref(true);
const progress = ref(0);
const containerRef = ref<HTMLElement | null>(null);
const beamRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);

let ctx: gsap.Context | null = null;
let finished = false;

function finishPreloader(immediate = false): void {
  if (finished) return;
  finished = true;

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

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    progress.value = 100;
    finishPreloader(true);
    return;
  }

  ctx = gsap.context(() => {
    const state = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => finishPreloader(false),
    });

    tl.fromTo(
      contentRef.value,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
    )
      .fromTo(
        beamRef.value,
        { scaleX: 0, opacity: 0.2 },
        { scaleX: 1, opacity: 1, duration: 0.9, ease: 'power2.inOut' },
        0.1
      )
      .to(
        state,
        {
          value: 100,
          duration: 0.95,
          ease: 'power2.inOut',
          onUpdate: () => {
            progress.value = Math.round(state.value);
          },
        },
        0.1
      );
  }, containerRef.value ?? undefined);
});

onUnmounted(() => {
  ctx?.revert();
});
</script>

<template>
  <div
    v-if="visible"
    ref="containerRef"
    class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] px-6"
    role="status"
    aria-live="polite"
    aria-label="Đang khởi tạo hệ thống ánh sáng sân khấu"
  >
    <div ref="contentRef" class="w-full max-w-md text-center">
      <p class="text-xs font-medium tracking-[0.26em] text-[#A1A1AA]">
        INITIALIZING LIGHTING SYSTEM
      </p>
      <div class="mt-5 flex justify-center">
        <img
          src="/assets/aistudio/4e3beb37ce934ecd1782_4db3626d.jpg"
          alt="Lâm Thức Sound & Light — 076.937.3467 - 087.963.5979"
          referrerpolicy="no-referrer"
          class="h-36 sm:h-44 w-auto object-contain mix-blend-lighten select-none"
        />
      </div>

      <div class="relative mt-8 h-[1px] w-full overflow-hidden bg-white/10">
        <div
          ref="beamRef"
          class="h-full w-full origin-left bg-gradient-to-r from-transparent via-[#F59E0B] to-[#F5F5F5]"
          style="transform: scaleX(0)"
        />
      </div>

      <div class="mt-4 flex items-center justify-between text-xs text-[#A1A1AA]">
        <span class="tracking-[0.12em]">PREPARING YOUR EVENT EXPERIENCE</span>
        <span class="font-mono text-sm font-medium text-[#F59E0B] tabular-nums">
          {{ progress }}%
        </span>
      </div>

      <button
        type="button"
        class="mt-8 inline-flex items-center justify-center px-4 py-2 text-xs text-[#A1A1AA] transition-colors hover:text-[#F5F5F5]"
        @click="finishPreloader(false)"
      >
        Bỏ qua
      </button>
    </div>
  </div>
</template>
