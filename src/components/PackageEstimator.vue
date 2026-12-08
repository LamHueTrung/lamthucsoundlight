<script setup lang="ts">
import { computed, ref } from 'vue';
import { Calendar, Check, Info, Minus, Plus, SlidersHorizontal } from 'lucide-vue-next';
import { ADDON_ITEMS, DELIVERY_ZONES, SERVICE_PACKAGES } from '@/data/catalog';
import { EventCategory } from '@/types/stage';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { useToast } from '@/composables/useToast';
import { formatVnd, getMinEventDate } from '@/utils/format';
import QuoteSummaryCard from './QuoteSummaryCard.vue';

const {
  selectedEventCategory,
  selectedPackageId,
  selectedPackage,
  tableCount,
  rentalDays,
  eventDate,
  isWeekendEvent,
  deliveryZoneId,
  oversizedTablesCount,
  recommendedUpgradePackage,
  selectEventCategory,
  selectPackage,
  getAddonQuantity,
  toggleAddon,
  setAddonQuantity,
  setTableCount,
  setRentalDays,
} = useQuoteEstimator();

const { pushToast } = useToast();

const minDate = getMinEventDate();
const addonFilter = ref<'all' | 'lighting' | 'sound' | 'stage' | 'crew'>('all');

const eventTabs: Array<{ id: EventCategory; label: string; hint: string }> = [
  { id: EventCategory.WEDDING, label: 'Cưới hỏi · Đính hôn', hint: 'Ánh sáng Champagne · Trắng ấm · Hồng phấn' },
  { id: EventCategory.BIRTHDAY, label: 'Sinh nhật · Thôi nôi', hint: 'Ánh sáng Hổ phách · Vàng ấm · Hồng dịu' },
  { id: EventCategory.CORPORATE, label: 'Khai trương · Tất niên', hint: 'Ánh sáng Đỏ · Xanh dương · Hổ phách' },
];

const addonFilterTabs: Array<{ id: 'all' | 'lighting' | 'sound' | 'stage' | 'crew'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'lighting', label: 'Ánh sáng' },
  { id: 'sound', label: 'Âm thanh' },
  { id: 'stage', label: 'Không gian' },
  { id: 'crew', label: 'Kỹ thuật' },
];

const filteredAddons = computed(() => {
  if (addonFilter.value === 'all') return ADDON_ITEMS;
  return ADDON_ITEMS.filter((item) => item.category === addonFilter.value);
});

const activeEventHint = computed(() => {
  return eventTabs.find((tab) => tab.id === selectedEventCategory.value)?.hint ?? '';
});

function handleSelectPackage(pkgId: string, pkgName: string): void {
  selectPackage(pkgId);
  pushToast('Đã chọn gói dịch vụ', pkgName, 'info', 2400);
}

function handleUpgradePackage(): void {
  if (!recommendedUpgradePackage.value) return;
  const target = recommendedUpgradePackage.value;
  selectPackage(target.id);
  pushToast(
    'Đã nâng cấp gói phù hợp quy mô',
    `Chuyển sang ${target.name} tối ưu cho ${tableCount.value} bàn tiệc.`,
    'success'
  );
}
</script>

<template>
  <section id="packages" class="border-t border-white/10 bg-[#09090B]/55 py-20 sm:py-28">
    <div class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <!-- Section Header -->
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="text-xs font-medium tracking-[0.14em] text-[#F59E0B]">
            03 · Gói Dịch vụ & Dự toán Chi phí
          </p>
          <h2 class="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F5]">
            Chọn gói cấu hình và tính chi phí chính xác theo quy mô tiệc
          </h2>
        </div>

        <p class="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
          Đơn giá minh bạch từng hạng mục thiết bị, tự động tính ưu đãi thuê nhiều ngày (60% từ ngày thứ 2) và khuyến nghị công suất loa theo số bàn thực tế.
        </p>
      </div>

      <!-- Event Category Selector (Also updates Stage Lighting Tone) -->
      <div class="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-y border-white/10 py-5">
        <div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Chọn loại sự kiện">
          <button
            v-for="tab in eventTabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="selectedEventCategory === tab.id"
            class="h-10 rounded-lg px-4 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            :class="
              selectedEventCategory === tab.id
                ? 'bg-[#F59E0B] text-[#09090B] font-semibold'
                : 'bg-[#111114] text-[#A1A1AA] border border-white/10 hover:text-[#F5F5F5]'
            "
            @click="selectEventCategory(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>

        <p class="text-xs text-[#A1A1AA]">
          Tông sáng đề xuất: <span class="text-[#F5F5F5]">{{ activeEventHint }}</span>
        </p>
      </div>

      <!-- Main 2-Column Estimator Layout: Left Configurator (8 cols) + Right Sticky Summary (4 cols) -->
      <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div class="lg:col-span-8 space-y-10">
          <!-- STEP A: Package Selection Grid -->
          <div>
            <div class="flex items-baseline justify-between gap-4">
              <h3 class="text-lg font-semibold text-[#F5F5F5]">
                1. Chọn gói âm thanh & ánh sáng tiêu chuẩn
              </h3>
              <span class="hidden sm:inline text-xs text-[#A1A1AA]">Đơn giá đã bao gồm lắp đặt & kỹ thuật viên</span>
              <span class="inline sm:hidden text-[11px] text-[#F59E0B]">Vuốt ngang xem 3 gói →</span>
            </div>

            <div class="mt-5 flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-5 px-5 pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3">
              <article
                v-for="pkg in SERVICE_PACKAGES"
                :key="pkg.id"
                class="flex w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-xl border p-5 transition-colors duration-150 md:w-auto md:max-w-none"
                :class="
                  selectedPackageId === pkg.id
                    ? 'border-[#F59E0B] bg-[#111114]'
                    : 'border-white/10 bg-[#111114] hover:border-white/25'
                "
              >
                <div>
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span
                      :class="pkg.isSignatureVideoRig ? 'text-[#F59E0B] font-medium' : 'text-[#A1A1AA]'"
                    >
                      {{ pkg.tierLabel }}
                    </span>
                    <span
                      v-if="selectedPackageId === pkg.id"
                      class="inline-flex items-center gap-1 font-medium text-[#F59E0B]"
                    >
                      <Check class="h-3.5 w-3.5" />
                      <span>Đang chọn</span>
                    </span>
                  </div>

                  <h4 class="mt-2.5 text-base font-semibold leading-snug text-[#F5F5F5]">
                    {{ pkg.name }}
                  </h4>

                  <div class="mt-3 flex items-baseline gap-1.5">
                    <span class="font-mono text-2xl font-semibold text-[#F5F5F5] tabular-nums">
                      {{ formatVnd(pkg.basePrice) }}
                    </span>
                    <span class="text-xs text-[#A1A1AA]">/ ngày 1</span>
                  </div>

                  <p class="mt-3 text-xs leading-relaxed text-[#A1A1AA]">
                    {{ pkg.summary }}
                  </p>

                  <!-- Concise Equipment Spec List -->
                  <ul class="mt-4 space-y-2 border-t border-white/10 pt-4">
                    <li
                      v-for="(spec, sIdx) in pkg.specs"
                      :key="sIdx"
                      class="flex items-start gap-2 text-xs leading-relaxed text-[#F5F5F5]/85"
                    >
                      <Check class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                      <span>{{ spec }}</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  class="mt-6 h-10 w-full rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer"
                  :class="
                    selectedPackageId === pkg.id
                      ? 'bg-[#F59E0B] text-[#09090B] hover:bg-[#D97706]'
                      : 'border border-white/15 bg-[#16161A] text-[#F5F5F5] hover:border-[#F59E0B]/60 hover:text-[#F59E0B]'
                  "
                  @click="handleSelectPackage(pkg.id, pkg.name)"
                >
                  {{ selectedPackageId === pkg.id ? 'Đang áp dụng gói này' : 'Chọn gói này' }}
                </button>
              </article>
            </div>
          </div>

          <!-- STEP B: Event Parameters (Date, Tables, Days, Delivery Zone) -->
          <div class="rounded-xl border border-white/10 bg-[#111114] p-6">
            <h3 class="text-lg font-semibold text-[#F5F5F5]">
              2. Thông số quy mô & lịch tổ chức
            </h3>

            <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <!-- Date Picker -->
              <div>
                <label for="estimator-date" class="block text-xs font-medium text-[#A1A1AA]">
                  Ngày tổ chức sự kiện
                </label>
                <div class="relative mt-2">
                  <Calendar
                    class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  />
                  <input
                    id="estimator-date"
                    v-model="eventDate"
                    type="date"
                    :min="minDate"
                    class="h-11 w-full rounded-lg border border-white/10 bg-[#16161A] pl-10 pr-3 font-mono text-sm text-[#F5F5F5] tabular-nums transition-colors focus:border-[#F59E0B]"
                  />
                </div>
                <p v-if="isWeekendEvent" class="mt-1.5 text-xs text-[#F59E0B]">
                  Ngày cuối tuần cao điểm — nên giữ lịch sớm trước 7 ngày.
                </p>
                <p v-else class="mt-1.5 text-xs text-[#A1A1AA]">
                  Lịch thi công tiêu chuẩn, sẵn sàng lắp đặt.
                </p>
              </div>

              <!-- Table Count Stepper -->
              <div>
                <label class="block text-xs font-medium text-[#A1A1AA]">
                  Số bàn tiệc dự kiến
                </label>
                <div class="mt-2 flex h-11 items-center rounded-lg border border-white/10 bg-[#16161A]">
                  <button
                    type="button"
                    class="flex h-full w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-[#F5F5F5] disabled:opacity-35 cursor-pointer"
                    :disabled="tableCount <= 5"
                    aria-label="Giảm số bàn tiệc"
                    @click="setTableCount(tableCount - 5)"
                  >
                    <Minus class="h-4 w-4" />
                  </button>
                  <div class="flex-1 text-center font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">
                    {{ tableCount }} bàn
                  </div>
                  <button
                    type="button"
                    class="flex h-full w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-[#F5F5F5] disabled:opacity-35 cursor-pointer"
                    :disabled="tableCount >= 100"
                    aria-label="Tăng số bàn tiệc"
                    @click="setTableCount(tableCount + 5)"
                  >
                    <Plus class="h-4 w-4" />
                  </button>
                </div>
                <p class="mt-1.5 text-xs text-[#A1A1AA] tabular-nums">
                  Tương đương khoảng {{ tableCount * 10 }} khách mời.
                </p>
              </div>

              <!-- Rental Days Stepper -->
              <div>
                <label class="block text-xs font-medium text-[#A1A1AA]">
                  Số ngày thuê thiết bị
                </label>
                <div class="mt-2 flex h-11 items-center rounded-lg border border-white/10 bg-[#16161A]">
                  <button
                    type="button"
                    class="flex h-full w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-[#F5F5F5] disabled:opacity-35 cursor-pointer"
                    :disabled="rentalDays <= 1"
                    aria-label="Giảm số ngày thuê"
                    @click="setRentalDays(rentalDays - 1)"
                  >
                    <Minus class="h-4 w-4" />
                  </button>
                  <div class="flex-1 text-center font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums">
                    {{ rentalDays }} ngày
                  </div>
                  <button
                    type="button"
                    class="flex h-full w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-[#F5F5F5] disabled:opacity-35 cursor-pointer"
                    :disabled="rentalDays >= 7"
                    aria-label="Tăng số ngày thuê"
                    @click="setRentalDays(rentalDays + 1)"
                  >
                    <Plus class="h-4 w-4" />
                  </button>
                </div>
                <p class="mt-1.5 text-xs text-[#A1A1AA]">
                  Từ ngày thứ 2 tính ưu đãi 60%/ngày.
                </p>
              </div>
            </div>

            <!-- Transparent Acoustic Scale Notice if tables exceed selected package maxTables -->
            <div
              v-if="selectedPackage && oversizedTablesCount > 0"
              class="mt-5 flex flex-col gap-3 rounded-lg border border-[#F59E0B]/35 bg-[#16161A] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div class="flex items-start gap-2.5 text-xs leading-relaxed text-[#F5F5F5]/90">
                <Info class="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span>
                  Quy mô <strong class="font-mono tabular-nums">{{ tableCount }} bàn</strong> vượt mức chuẩn của
                  {{ selectedPackage.name }} ({{ selectedPackage.recommendedTablesLabel }}). Hệ thống tự động cộng thêm loa delay phủ âm hoặc bạn có thể chuyển sang gói cao hơn để tối ưu chi phí.
                </span>
              </div>

              <button
                v-if="recommendedUpgradePackage"
                type="button"
                class="h-9 shrink-0 rounded-lg bg-[#F59E0B] px-3.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] whitespace-nowrap cursor-pointer"
                @click="handleUpgradePackage"
              >
                Chuyển sang {{ recommendedUpgradePackage.name.split('—')[0].trim() }}
              </button>
            </div>

            <!-- Delivery Zone Selection -->
            <div class="mt-6 border-t border-white/10 pt-5">
              <p class="text-xs font-medium text-[#A1A1AA]">Khu vực vận chuyển & thi công</p>
              <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  v-for="zone in DELIVERY_ZONES"
                  :key="zone.id"
                  type="button"
                  class="flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors cursor-pointer"
                  :class="
                    deliveryZoneId === zone.id
                      ? 'border-[#F59E0B] bg-[#16161A]'
                      : 'border-white/10 bg-[#09090B]/60 hover:border-white/25'
                  "
                  @click="deliveryZoneId = zone.id"
                >
                  <div class="flex w-full items-baseline justify-between gap-2">
                    <span class="text-xs font-semibold text-[#F5F5F5]">{{ zone.label }}</span>
                    <span class="font-mono text-xs font-medium text-[#F59E0B] tabular-nums shrink-0">
                      {{ zone.fee === 0 ? 'Miễn phí' : formatVnd(zone.fee) }}
                    </span>
                  </div>
                  <p class="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {{ zone.description }}
                  </p>
                </button>
              </div>
            </div>
          </div>

          <!-- STEP C: Equipment Add-ons Checkboxes with Quantity Steppers -->
          <div class="rounded-xl border border-white/10 bg-[#111114] p-6">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 class="text-lg font-semibold text-[#F5F5F5]">
                  3. Thiết bị & hạng mục mở rộng tùy chọn
                </h3>
                <p class="mt-1 text-xs text-[#A1A1AA]">
                  Bổ sung đèn Par LED, Beam 295W, máy khói Haze, trần sao mở rộng hoặc màn hình LED theo nhu cầu thực tế.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-1 rounded-lg bg-[#09090B] p-1 border border-white/10">
                <button
                  v-for="tab in addonFilterTabs"
                  :key="tab.id"
                  type="button"
                  class="h-8 rounded-md px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  :class="
                    addonFilter === tab.id
                      ? 'bg-[#16161A] text-[#F5F5F5]'
                      : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
                  "
                  @click="addonFilter = tab.id"
                >
                  {{ tab.label }}
                </button>
              </div>
            </div>

            <div class="mt-5 divide-y divide-white/10 border-t border-white/10">
              <div
                v-for="addon in filteredAddons"
                :key="addon.id"
                class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <label class="flex flex-1 cursor-pointer items-start gap-3.5">
                  <input
                    type="checkbox"
                    :checked="getAddonQuantity(addon.id) > 0"
                    class="mt-1 h-4 w-4 rounded border-white/25 bg-[#16161A] accent-[#F59E0B] cursor-pointer"
                    @change="toggleAddon(addon.id)"
                  />
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-baseline gap-2">
                      <span class="text-sm font-medium text-[#F5F5F5]">{{ addon.name }}</span>
                      <span class="text-xs text-[#A1A1AA]">· {{ addon.categoryLabel }}</span>
                    </div>
                    <p class="mt-1 text-xs text-[#A1A1AA]">
                      {{ addon.specNote }}
                    </p>
                  </div>
                </label>

                <div class="flex items-center justify-between gap-4 pl-7 sm:justify-end sm:pl-0">
                  <div class="text-right">
                    <div class="font-mono text-sm font-medium text-[#F5F5F5] tabular-nums">
                      {{ formatVnd(addon.unitPrice) }}
                    </div>
                    <div class="text-xs text-[#A1A1AA]">/ {{ addon.unitLabel }}</div>
                  </div>

                  <div
                    v-if="getAddonQuantity(addon.id) > 0"
                    class="flex h-9 items-center rounded-lg border border-[#F59E0B]/50 bg-[#16161A]"
                  >
                    <button
                      type="button"
                      class="flex h-full w-8 items-center justify-center text-[#F5F5F5] hover:text-[#F59E0B] cursor-pointer"
                      :aria-label="`Giảm số lượng ${addon.name}`"
                      @click="setAddonQuantity(addon.id, getAddonQuantity(addon.id) - 1)"
                    >
                      <Minus class="h-3.5 w-3.5" />
                    </button>
                    <span class="w-7 text-center font-mono text-xs font-semibold text-[#F5F5F5] tabular-nums">
                      {{ getAddonQuantity(addon.id) }}
                    </span>
                    <button
                      type="button"
                      class="flex h-full w-8 items-center justify-center text-[#F5F5F5] hover:text-[#F59E0B] disabled:opacity-35 cursor-pointer"
                      :disabled="getAddonQuantity(addon.id) >= addon.maxQty"
                      :aria-label="`Tăng số lượng ${addon.name}`"
                      @click="setAddonQuantity(addon.id, getAddonQuantity(addon.id) + 1)"
                    >
                      <Plus class="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    v-else
                    type="button"
                    class="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 bg-[#16161A] px-3 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
                    @click="setAddonQuantity(addon.id, 1)"
                  >
                    <Plus class="h-3.5 w-3.5" />
                    <span>Thêm</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sticky Desktop Quote Summary Column -->
        <aside class="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
          <QuoteSummaryCard />
          <div class="mt-4 flex items-start gap-2.5 px-1 text-xs leading-relaxed text-[#A1A1AA]">
            <SlidersHorizontal class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
            <span>
              Giá dự toán tự động đồng bộ với biểu mẫu đặt lịch bên dưới và giữ nguyên mức giá trong vòng 14 ngày kể từ ngày xác nhận.
            </span>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>
