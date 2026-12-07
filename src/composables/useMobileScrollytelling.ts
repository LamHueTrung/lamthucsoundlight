import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOBILE_STORY_CHAPTERS, type MobileStoryChapter } from '@/data/mobileChapters';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';

gsap.registerPlugin(ScrollTrigger);

/**
 * Mobile 4-stage continuous scrollytelling state:
 * Scene 0 (0.00 -> 0.22): Full-bleed Opening Stage Rig Reveal
 * Scene 1 (0.22 -> 0.48): Chapter 01 — Birthday & Baby Party
 * Scene 2 (0.48 -> 0.74): Chapter 02 — Wedding & Engagement
 * Scene 3 (0.74 -> 1.00): Chapter 03 — Grand Opening & Year End Party
 */
export function useMobileScrollytelling(containerRef: Ref<HTMLElement | null>) {
  const { setLightingTheme } = useQuoteEstimator();

  const scrollProgress = ref(0);
  const manualSceneIndex = ref(0);
  const hasScrolled = ref(false);
  const reducedMotion = ref(false);

  const activeSceneIndex = computed<number>(() => {
    if (reducedMotion.value) return manualSceneIndex.value;
    const p = scrollProgress.value;
    if (p < 0.22) return 0;
    if (p < 0.48) return 1;
    if (p < 0.74) return 2;
    return 3;
  });

  const activeChapter = computed<MobileStoryChapter | null>(() => {
    if (activeSceneIndex.value === 0) return null;
    return MOBILE_STORY_CHAPTERS[activeSceneIndex.value - 1] ?? null;
  });

  // Smooth continuous opacity & parallax values for each of the 4 scenes (scrubbed 1:1 with finger scroll)
  const sceneTransforms = computed(() => {
    const p = reducedMotion.value
      ? [0.05, 0.35, 0.61, 0.88][manualSceneIndex.value] ?? 0.05
      : scrollProgress.value;

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

    // Scene 0 (Intro Stage Rig): visible 0 -> 0.22, crossfade out 0.17 -> 0.25
    const s0FadeOut = clamp01((p - 0.16) / 0.1);
    const s0Opacity = 1 - s0FadeOut;
    const s0Scale = 1 + clamp01(p / 0.25) * 0.08;
    const s0TextY = -s0FadeOut * 28;

    // Scene 1 (Birthday): fade in 0.17 -> 0.26, stay, fade out 0.44 -> 0.52
    const s1In = clamp01((p - 0.17) / 0.09);
    const s1Out = clamp01((p - 0.44) / 0.09);
    const s1Opacity = s1In * (1 - s1Out);
    const s1PhotoOpacity = s1In;
    const s1Scale = 1.09 - clamp01((p - 0.17) / 0.34) * 0.09;
    const s1TextY = (1 - s1In) * 32 - s1Out * 26;

    // Scene 2 (Wedding): fade in 0.44 -> 0.53, stay, fade out 0.70 -> 0.78
    const s2In = clamp01((p - 0.44) / 0.09);
    const s2Out = clamp01((p - 0.70) / 0.09);
    const s2Opacity = s2In * (1 - s2Out);
    const s2PhotoOpacity = s2In;
    const s2Scale = 1.09 - clamp01((p - 0.44) / 0.34) * 0.09;
    const s2TextY = (1 - s2In) * 32 - s2Out * 26;

    // Scene 3 (Grand Opening): fade in 0.70 -> 0.79, stay to end
    const s3In = clamp01((p - 0.70) / 0.09);
    const s3Opacity = s3In;
    const s3PhotoOpacity = s3In;
    const s3Scale = 1.1 - clamp01((p - 0.70) / 0.3) * 0.1;
    const s3TextY = (1 - s3In) * 32;

    return {
      intro: { opacity: s0Opacity, photoOpacity: 1, scale: s0Scale, textY: s0TextY },
      chapters: [
        { opacity: s1Opacity, photoOpacity: s1PhotoOpacity, scale: s1Scale, textY: s1TextY },
        { opacity: s2Opacity, photoOpacity: s2PhotoOpacity, scale: s2Scale, textY: s2TextY },
        { opacity: s3Opacity, photoOpacity: s3PhotoOpacity, scale: s3Scale, textY: s3TextY },
      ],
    };
  });

  function jumpToScene(sceneIdx: number): void {
    const clamped = Math.max(0, Math.min(3, sceneIdx));
    hasScrolled.value = true;

    if (reducedMotion.value || !containerRef.value) {
      manualSceneIndex.value = clamped;
      if (clamped > 0) {
        setLightingTheme(MOBILE_STORY_CHAPTERS[clamped - 1].lightingThemeId);
      }
      return;
    }

    const rect = containerRef.value.getBoundingClientRect();
    const containerTop = rect.top + window.scrollY;
    const scrollableSpan = Math.max(1, containerRef.value.offsetHeight - window.innerHeight);

    // Land directly in the crisp active reading sweet-spot of each scene
    const targetRatios = [0.0, 0.33, 0.6, 0.87];
    const targetY = containerTop + scrollableSpan * targetRatios[clamped];

    window.scrollTo({
      top: targetY,
      behavior: 'smooth',
    });
  }

  watch(activeChapter, (chapter) => {
    if (chapter && window.innerWidth < 768) {
      setLightingTheme(chapter.lightingThemeId);
    }
  });

  let mm: gsap.MatchMedia | null = null;
  let ctx: gsap.Context | null = null;

  onMounted(() => {
    reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!containerRef.value) return;

    mm = gsap.matchMedia();

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: containerRef.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          onUpdate: (self) => {
            scrollProgress.value = self.progress;
            if (self.progress > 0.03 && !hasScrolled.value) {
              hasScrolled.value = true;
            }
          },
        });
      }, containerRef.value ?? undefined);
    });
  });

  onUnmounted(() => {
    ctx?.revert();
    mm?.revert();
  });

  return {
    chapters: MOBILE_STORY_CHAPTERS,
    scrollProgress,
    activeSceneIndex,
    activeChapter,
    sceneTransforms,
    hasScrolled,
    reducedMotion,
    jumpToScene,
  };
}
