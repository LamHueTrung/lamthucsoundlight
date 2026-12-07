import { onMounted, onUnmounted, ref, type Ref } from 'vue';

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function interpolatePalette(colors: [string, string, string], t: number): string {
  const wrapped = ((t % 3) + 3) % 3;
  const indexA = Math.floor(wrapped) % 3;
  const indexB = (indexA + 1) % 3;
  const frac = wrapped - Math.floor(wrapped);
  const [r1, g1, b1] = hexToRgb(colors[indexA]);
  const [r2, g2, b2] = hexToRgb(colors[indexB]);
  const r = Math.round(r1 + (r2 - r1) * frac);
  const g = Math.round(g1 + (g2 - g1) * frac);
  const b = Math.round(b1 + (b2 - b1) * frac);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Performance-engineered stage animation clock.
 * - Automatically pauses via IntersectionObserver when the target section leaves the viewport.
 * - Respects prefers-reduced-motion.
 * - Caps frame delta to prevent jump artifacts after background tab resumes.
 */
export function useStageAnimation(
  sectionRef: Ref<HTMLElement | null>,
  options: { autoPlay?: boolean; fpsCap?: number } = {}
) {
  const isPlaying = ref(options.autoPlay ?? true);
  const isVisible = ref(true);
  const reducedMotion = ref(false);
  const animTime = ref(0);

  let rafId = 0;
  let lastTs = 0;
  let observer: IntersectionObserver | null = null;
  let mediaQuery: MediaQueryList | null = null;

  const minFrameMs = options.fpsCap ? 1000 / options.fpsCap : 0;
  let accumulatedMs = 0;

  function tick(ts: number): void {
    if (!lastTs) lastTs = ts;
    const rawMs = Math.min(50, ts - lastTs);
    lastTs = ts;

    if (isPlaying.value && isVisible.value && !reducedMotion.value) {
      accumulatedMs += rawMs;
      if (accumulatedMs >= minFrameMs) {
        animTime.value += accumulatedMs / 1000;
        accumulatedMs = 0;
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function handleMotionChange(e: MediaQueryListEvent): void {
    reducedMotion.value = e.matches;
  }

  onMounted(() => {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.value = mediaQuery.matches;
    mediaQuery.addEventListener('change', handleMotionChange);

    if (sectionRef.value && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isVisible.value = entry.isIntersecting;
          }
        },
        { rootMargin: '120px 0px 120px 0px', threshold: 0.01 }
      );
      observer.observe(sectionRef.value);
    }

    rafId = window.requestAnimationFrame(tick);
  });

  onUnmounted(() => {
    window.cancelAnimationFrame(rafId);
    observer?.disconnect();
    mediaQuery?.removeEventListener('change', handleMotionChange);
  });

  return {
    isPlaying,
    isVisible,
    reducedMotion,
    animTime,
  };
}
