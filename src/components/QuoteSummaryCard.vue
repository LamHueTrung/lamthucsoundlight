<script setup lang="ts">
import { ArrowRight, Check, Copy, RotateCcw, Sparkles } from 'lucide-vue-next';
import { ref } from 'vue';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { useToast } from '@/composables/useToast';
import { scrollToTarget } from '@/composables/useSmoothScroll';
import { formatShortDate, formatVnd } from '@/utils/format';

const props = withDefaults(
  defineProps<{
    inDrawer?: boolean;
  }>(),
  {
    inDrawer: false,
  }
);

const emit = defineEmits<{
  proceedToBooking: [];
}>();

const {
  selectedPackage,
  tableCount,
  rentalDays,
  extraDaysCount,
  eventDate,
  selectedDeliveryZone,
  includeVat,
  itemizedAddons,
  packageBasePrice,
  packageExtraDaysFee,
  oversizedTablesCount,
  acousticScaleFee,
  deliveryFee,
  subtotalBeforeVat,
  vatAmount,
  grandTotal,
  depositAmount,
  selectPackage,
  clearPackage,
  resetQuote,
  formatQuoteAsText,
} = useQuoteEstimator();

const { pushToast } = useToast();
const copied = ref(false);

async function copyQuote(): Promise<void> {
  const text = formatQuoteAsText();
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    pushToast(
      'Đã sao chép bảng dự toán',
      'Bạn có thể dán trực tiếp vào Zalo hoặc email để trao đổi với đội ngũ.',
      'success'
    );
    window.setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    pushToast(
      'Không thể truy cập bộ nhớ tạm',
      'Vui lòng tiến hành đặt lịch để lưu biên nhận dự toán.',
      'warning'
    );
  }
}

function handleProceed(): void {
  emit('proceedToBooking');
  scrollToTarget('#booking');
}

function handleReset(): void {
  resetQuote();
  pushToast('Đã đặt lại cấu hình mặc định', 'Cấu hình đã trở về Gói Sân Khấu Chuẩn — 25 bàn.', 'info');
}
</script>

<template>
  <div
    class="rounded-xl border border-white/10 bg-[#111114]"
    :class="props.inDrawer ? 'p-5' : 'p-6 sm:p-7'"
  >
    <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
      <div>
        <p class="text-xs font-medium text-[#F59E0B]">Bảng dự toán trực tiếp</p>
        <h3 class="mt-0.5 text-lg font-semibold text-[#F5F5F5]">Chi tiết chi phí</h3>
      </div>

      <button
        v-if="selectedPackage"
        type="button"
        class="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs text-[#A1A1AA] transition-colors hover:bg-[#16161A] hover:text-[#F5F5F5] cursor-pointer"
        @click="handleReset"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        <span>Đặt lại</span>
      </button>
    </div>

    <!-- Empty State -->
    <div v-if="!selectedPackage" class="py-10 text-center">
      <Sparkles class="mx-auto h-7 w-7 text-[#A1A1AA]" />
      <p class="mt-3 text-sm font-medium text-[#F5F5F5]">Chưa có gói dịch vụ nào được chọn</p>
      <p class="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
        Chọn một trong các gói âm thanh ánh sáng ở cột bên trái để hệ thống tính toán dự toán chính xác theo quy mô tiệc.
      </p>
      <button
        type="button"
        class="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#F59E0B] px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] cursor-pointer"
        @click="selectPackage('pkg-signature')"
      >
        Chọn Gói Sân Khấu Chuẩn
      </button>
    </div>

    <!-- Active Itemized Quote -->
    <div v-else class="mt-5 space-y-5">
      <!-- Selected Package Header -->
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-sm font-semibold text-[#F5F5F5]">{{ selectedPackage.name }}</p>
          <p class="mt-1 text-xs text-[#A1A1AA] tabular-nums">
            {{ formatShortDate(eventDate) }} · {{ tableCount }} bàn · {{ rentalDays }} ngày
          </p>
        </div>
        <button
          type="button"
          class="text-xs text-[#A1A1AA] underline-offset-2 transition-colors hover:text-[#F5F5F5] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          @click="clearPackage"
        >
          Bỏ chọn
        </button>
      </div>

      <!-- Line Items -->
      <div class="space-y-3 border-y border-white/10 py-4 text-sm">
        <div class="flex items-baseline justify-between gap-3">
          <span class="text-[#A1A1AA]">Gói cơ bản (Ngày 1)</span>
          <span class="font-mono font-medium text-[#F5F5F5] tabular-nums">
            {{ formatVnd(packageBasePrice) }}
          </span>
        </div>

        <div
          v-if="packageExtraDaysFee > 0"
          class="flex items-baseline justify-between gap-3"
        >
          <span class="text-[#A1A1AA]">
            Thêm {{ extraDaysCount }} ngày thuê (60%/ngày)
          </span>
          <span class="font-mono font-medium text-[#F5F5F5] tabular-nums">
            {{ formatVnd(packageExtraDaysFee) }}
          </span>
        </div>

        <div
          v-if="acousticScaleFee > 0"
          class="flex items-baseline justify-between gap-3"
        >
          <span class="text-amber-300/90">
            Mở rộng loa phủ âm (+{{ oversizedTablesCount }} bàn)
          </span>
          <span class="font-mono font-medium text-amber-300 tabular-nums">
            {{ formatVnd(acousticScaleFee) }}
          </span>
        </div>

        <!-- Selected Add-ons -->
        <div v-if="itemizedAddons.length > 0" class="space-y-2 pt-2 border-t border-white/[0.06]">
          <p class="text-xs font-medium text-[#A1A1AA]">Thiết bị bổ sung</p>
          <div
            v-for="item in itemizedAddons"
            :key="item.addon.id"
            class="flex items-baseline justify-between gap-3 text-xs"
          >
            <span class="text-[#F5F5F5]/85">
              {{ item.addon.name }}
              <span class="font-mono text-[#A1A1AA] tabular-nums">×{{ item.quantity }}</span>
            </span>
            <span class="font-mono text-[#F5F5F5] tabular-nums shrink-0">
              {{ formatVnd(item.lineTotal) }}
            </span>
          </div>
        </div>

        <!-- Delivery Fee -->
        <div class="flex items-baseline justify-between gap-3 pt-2 border-t border-white/[0.06]">
          <span class="text-[#A1A1AA]">{{ selectedDeliveryZone.label }}</span>
          <span class="font-mono font-medium text-[#F5F5F5] tabular-nums">
            {{ deliveryFee === 0 ? 'Miễn phí' : formatVnd(deliveryFee) }}
          </span>
        </div>
      </div>

      <!-- Optional VAT Invoice Toggle -->
      <label class="flex cursor-pointer items-center justify-between gap-3 text-xs">
        <span class="text-[#A1A1AA]">Xuất hóa đơn GTGT (VAT 8%)</span>
        <span class="flex items-center gap-2.5">
          <span v-if="includeVat" class="font-mono text-[#F5F5F5] tabular-nums">
            +{{ formatVnd(vatAmount) }}
          </span>
          <input
            v-model="includeVat"
            type="checkbox"
            class="h-4 w-4 rounded border-white/20 bg-[#16161A] accent-[#F59E0B] cursor-pointer"
          />
        </span>
      </label>

      <!-- Totals -->
      <div class="rounded-lg bg-[#16161A] p-4">
        <div class="flex items-baseline justify-between gap-3">
          <span class="text-xs font-medium text-[#A1A1AA]">Tổng chi phí dự toán</span>
          <span class="font-mono text-xl sm:text-2xl font-semibold text-[#F59E0B] tabular-nums">
            {{ formatVnd(grandTotal) }}
          </span>
        </div>
        <div class="mt-2 flex items-baseline justify-between gap-3 border-t border-white/10 pt-2 text-xs">
          <span class="text-[#A1A1AA]">Tạm tính trước VAT</span>
          <span class="font-mono text-[#F5F5F5]/80 tabular-nums">{{ formatVnd(subtotalBeforeVat) }}</span>
        </div>
        <div class="mt-1.5 flex items-baseline justify-between gap-3 text-xs">
          <span class="text-[#A1A1AA]">Đặt cọc giữ lịch đề xuất (30%)</span>
          <span class="font-mono font-medium text-[#F5F5F5] tabular-nums">
            {{ formatVnd(depositAmount) }}
          </span>
        </div>
      </div>

      <!-- Primary & Secondary Actions -->
      <div class="flex flex-col gap-2.5">
        <button
          type="button"
          class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-5 text-sm font-semibold text-[#09090B] transition-colors duration-150 hover:bg-[#D97706] cursor-pointer"
          @click="handleProceed"
        >
          <span>Đặt lịch với cấu hình này</span>
          <ArrowRight class="h-4 w-4" />
        </button>

        <button
          type="button"
          class="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-transparent px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#16161A] cursor-pointer"
          @click="copyQuote"
        >
          <Check v-if="copied" class="h-3.5 w-3.5 text-[#F59E0B]" />
          <Copy v-else class="h-3.5 w-3.5 text-[#A1A1AA]" />
          <span>{{ copied ? 'Đã sao chép báo giá' : 'Sao chép bảng báo giá' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
