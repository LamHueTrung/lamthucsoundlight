<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { ChevronUp, Phone, X } from 'lucide-vue-next';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { scrollToTarget } from '@/composables/useSmoothScroll';
import { formatVnd } from '@/utils/format';
import QuoteSummaryCard from './QuoteSummaryCard.vue';

const {
  selectedPackage,
  grandTotal,
  tableCount,
  mobileQuoteDrawerOpen,
} = useQuoteEstimator();

// Stay cleanly out of the way during the Mobile Scrollytelling Hero so chapter nav & CTA are never obstructed
const showBottomBar = ref(false);
let heroObserver: IntersectionObserver | null = null;

function goToBooking(): void {
  mobileQuoteDrawerOpen.value = false;
  scrollToTarget('#booking', -64);
}

onMounted(() => {
  const heroEl = document.getElementById('hero');
  if (!heroEl || !('IntersectionObserver' in window)) {
    showBottomBar.value = true;
    return;
  }

  heroObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry) {
        // Show sticky quote bar once the user leaves the Hero storytelling experience
        showBottomBar.value = !entry.isIntersecting;
      }
    },
    { threshold: 0.08 }
  );

  heroObserver.observe(heroEl);
});

onUnmounted(() => {
  heroObserver?.disconnect();
});
</script>

<template>
  <!-- Compact Mobile Sticky Bottom Bar (Hidden while inside Hero Scrollytelling, slides in cleanly below Hero) -->
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="translate-y-full opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-full opacity-0"
  >
    <div
      v-if="showBottomBar"
      class="fixed bottom-0 left-0 right-0 z-30 border-t border-white/15 bg-[#111114]/95 px-4 pt-2.5 pb-[max(env(safe-area-inset-bottom,0px),10px)] backdrop-blur-md lg:hidden"
    >
      <div class="mx-auto flex max-w-xl items-center justify-between gap-2.5">
        <button
          type="button"
          class="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left transition-opacity active:opacity-80 cursor-pointer"
          @click="mobileQuoteDrawerOpen = true"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1 text-[11px] text-[#A1A1AA] tabular-nums">
              <span class="truncate">
                {{ selectedPackage ? `${tableCount} bàn · Chi tiết dự toán` : 'Chưa chọn gói' }}
              </span>
              <ChevronUp class="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
            </div>
            <div class="font-mono text-base font-semibold text-[#F59E0B] tabular-nums">
              {{ formatVnd(grandTotal) }}
            </div>
          </div>
        </button>

        <a
          href="tel:0769373467"
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#16161A] text-[#F59E0B] active:scale-[0.96]"
          aria-label="Gọi ngay 076.937.3467"
        >
          <Phone class="h-4 w-4" />
        </a>

        <button
          type="button"
          class="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#F59E0B] px-4 text-xs font-semibold text-[#09090B] transition-transform duration-150 active:scale-[0.97] active:bg-[#D97706] whitespace-nowrap cursor-pointer"
          @click="goToBooking"
        >
          Đặt lịch ngay
        </button>
      </div>
    </div>
  </Transition>

  <!-- Mobile Quote Drawer -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="mobileQuoteDrawerOpen"
        class="fixed inset-0 z-50 flex items-end bg-black/80 backdrop-blur-sm lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Chi tiết bảng dự toán"
        @click.self="mobileQuoteDrawerOpen = false"
      >
        <div class="max-h-[85svh] w-full overflow-y-auto rounded-t-2xl border-t border-white/15 bg-[#09090B] px-4 pt-4 pb-[max(env(safe-area-inset-bottom,0px),16px)]">
          <div class="mb-3 flex items-center justify-between px-1">
            <span class="text-sm font-semibold text-[#F5F5F5]">Tóm tắt dự toán</span>
            <button
              type="button"
              class="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#111114] text-[#F5F5F5] active:scale-[0.96] cursor-pointer"
              aria-label="Đóng bảng dự toán"
              @click="mobileQuoteDrawerOpen = false"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <QuoteSummaryCard :in-drawer="true" @proceed-to-booking="mobileQuoteDrawerOpen = false" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
