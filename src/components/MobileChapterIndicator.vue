<script setup lang="ts">
import type { MobileStoryChapter } from '@/data/mobileChapters';

defineProps<{
  activeChapter: MobileStoryChapter | null;
  progress: number;
}>();
</script>

<template>
  <div class="w-full">
    <div class="flex items-center justify-between gap-3 text-[11px]">
      <span class="font-medium tracking-[0.12em] text-[#F5F5F5]/90 truncate">
        {{ activeChapter ? `${activeChapter.index} / 03 · ${activeChapter.eventTitle}` : '00 · Sân khấu thực tế' }}
      </span>
      <span class="font-mono text-[#F59E0B] tabular-nums shrink-0">
        {{ Math.round(progress * 100) }}%
      </span>
    </div>

    <!-- Single Ultra-Clean Hairline Scroll Progress Bar -->
    <div class="mt-2 h-[1.5px] w-full overflow-hidden bg-white/15">
      <div
        class="h-full w-full origin-left bg-[#F59E0B]"
        :style="{ transform: `scaleX(${Math.max(0.04, Math.min(1, progress))})` }"
      />
    </div>
  </div>
</template>
