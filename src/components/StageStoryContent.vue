<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next';
import type { MobileStoryChapter } from '@/data/mobileChapters';

defineProps<{
  chapter: MobileStoryChapter;
  opacity: number;
  translateY: number;
  isActive: boolean;
}>();

const emit = defineEmits<{
  explore: [chapter: MobileStoryChapter];
}>();
</script>

<template>
  <div
    class="absolute inset-x-0 bottom-0 will-change-transform"
    :class="isActive ? 'pointer-events-auto' : 'pointer-events-none'"
    :style="{
      opacity: opacity.toFixed(3),
      transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)`,
    }"
  >
    <div class="space-y-3 pr-8">
      <div class="flex items-center gap-2 text-xs">
        <span class="font-mono font-semibold text-[#F59E0B] tabular-nums">{{ chapter.index }}</span>
        <span aria-hidden="true" class="text-white/30">/</span>
        <span class="font-medium tracking-[0.08em] text-[#F5F5F5]/85">{{ chapter.eventTitle }}</span>
      </div>

      <h2 class="text-[clamp(1.55rem,6.8vw,2.05rem)] font-semibold leading-[1.15] tracking-tight text-[#F5F5F5]">
        {{ chapter.headline }}
      </h2>

      <p class="text-[13.5px] leading-relaxed text-[#E4E4E7]/85">
        {{ chapter.description }}
      </p>

      <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
        <span>{{ chapter.highlights[0] }}</span>
        <span aria-hidden="true">·</span>
        <span>{{ chapter.highlights[1] }}</span>
      </div>

      <div class="pt-2">
        <button
          type="button"
          class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#09090B] transition-transform duration-150 active:scale-[0.97] active:bg-[#D97706] cursor-pointer"
          @click="emit('explore', chapter)"
        >
          <span>{{ chapter.ctaLabel }}</span>
          <ArrowRight class="h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  </div>
</template>
