import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let rafCallback: ((time: number) => void) | null = null;

export function initSmoothScroll(): () => void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Prioritize native iOS/Android inertia touch scrolling on mobile/coarse-pointer devices
  const isTouchOrMobile =
    window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

  if (prefersReducedMotion || isTouchOrMobile) {
    return () => {};
  }

  if (lenisInstance) {
    return destroySmoothScroll;
  }

  lenisInstance = new Lenis({
    duration: 1.05,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  rafCallback = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };

  gsap.ticker.add(rafCallback);
  gsap.ticker.lagSmoothing(0);

  return destroySmoothScroll;
}

export function destroySmoothScroll(): void {
  if (rafCallback) {
    gsap.ticker.remove(rafCallback);
    rafCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function scrollToTarget(target: string | HTMLElement, offset = -72): void {
  const element =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!element) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(element, { offset, duration: 0.95 });
  } else {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = Math.max(0, element.getBoundingClientRect().top + window.scrollY + offset);
    window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }
}

export function scrollToY(top: number, duration = 0.9): void {
  const safeTop = Math.max(0, top);
  if (lenisInstance) {
    lenisInstance.scrollTo(safeTop, { duration });
  } else {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: safeTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }
}
