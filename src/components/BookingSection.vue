<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  PhoneCall,
  User,
} from 'lucide-vue-next';
import { EventCategory, type BookingRecord } from '@/types/stage';
import { useQuoteEstimator } from '@/composables/useQuoteEstimator';
import { useToast } from '@/composables/useToast';
import {
  formatShortDate,
  formatVnd,
  generateBookingCode,
  getMinEventDate,
} from '@/utils/format';

const HOTLINES = [
  { id: '0769373467', display: '076.937.3467', label: 'Hotline / Zalo 1' },
  { id: '0879635979', display: '087.963.5979', label: 'Hotline / Zalo 2' },
] as const;

const CONTACT_METHODS = [
  { id: 'call', label: 'Gọi điện trực tiếp' },
  { id: 'zalo', label: 'Nhắn qua Zalo' },
  { id: 'sms', label: 'Gửi SMS xác nhận' },
] as const;

const CALLBACK_WINDOWS = [
  'Gọi ngay khi nhận lịch',
  'Buổi sáng (08:00 – 12:00)',
  'Buổi chiều (13:00 – 17:30)',
  'Buổi tối (18:00 – 21:30)',
] as const;

const {
  selectedPackage,
  selectedEventCategory,
  tableCount,
  rentalDays,
  eventDate,
  selectedDeliveryZone,
  itemizedAddons,
  subtotalBeforeVat,
  vatAmount,
  grandTotal,
  depositAmount,
  savedBookings,
  selectPackage,
  saveBookingRecord,
  formatQuoteAsText,
} = useQuoteEstimator();

const { pushToast } = useToast();
const minDate = getMinEventDate();

const form = reactive({
  customerName: '',
  phone: '',
  email: '',
  venueAddress: '',
  notes: '',
  preferredHotline: '0769373467' as '0769373467' | '0879635979',
  contactMethod: 'call' as 'call' | 'zalo' | 'sms',
  callbackWindow: CALLBACK_WINDOWS[0] as string,
});

const errors = reactive<Record<string, string>>({});
const isSubmitting = ref(false);
const confirmedBooking = ref<BookingRecord | null>(null);

const categoryOptions = [
  { id: EventCategory.WEDDING, label: 'Tiệc cưới · Đính hôn' },
  { id: EventCategory.BIRTHDAY, label: 'Sinh nhật · Thôi nôi' },
  { id: EventCategory.CORPORATE, label: 'Khai trương · Tất niên · Gala' },
];

const hasValidPackage = computed(() => selectedPackage.value !== null);

const activeHotlineObj = computed(() => {
  return HOTLINES.find((h) => h.id === form.preferredHotline) ?? HOTLINES[0];
});

// Pre-filled SMS URI carrying current quote directly to the selected hotline
const quickSmsHref = computed(() => {
  const pkgLabel = selectedPackage.value ? selectedPackage.value.name : 'Tư vấn gói sân khấu';
  const body = [
    `[LÂM THỨC SOUND & LIGHT] Yêu cầu tư vấn & giữ lịch`,
    `Gói: ${pkgLabel}`,
    `Ngày dự kiến: ${formatShortDate(eventDate.value)} (${rentalDays.value} ngày)`,
    `Quy mô: ${tableCount.value} bàn · ${selectedDeliveryZone.value.label}`,
    `Dự toán: ${formatVnd(grandTotal.value)}`,
  ].join('\n');
  return `sms:${form.preferredHotline}?body=${encodeURIComponent(body)}`;
});

function buildBookingSlipText(record: BookingRecord): string {
  const addonsLine =
    record.addonsSummary.length > 0
      ? record.addonsSummary.map((a) => `- ${a.name} x${a.quantity}`).join('\n')
      : 'Không có thiết bị bổ sung';
  return [
    `ĐƠN ĐẶT LỊCH — LÂM THỨC SOUND & LIGHT`,
    `Mã lịch: ${record.bookingCode}`,
    `Khách hàng: ${record.customerName} (${record.phone})`,
    `Ngày tổ chức: ${formatShortDate(record.eventDate)} (${record.rentalDays} ngày)`,
    `Địa điểm: ${record.venueAddress}`,
    `Gói dịch vụ: ${record.packageName} · ${record.tableCount} bàn`,
    `Thiết bị thêm:\n${addonsLine}`,
    `Tổng dự toán: ${formatVnd(record.totalAmount)} (Cọc 30%: ${formatVnd(record.depositAmount)})`,
    record.notes ? `Ghi chú: ${record.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

const confirmedSmsHref = computed(() => {
  if (!confirmedBooking.value) return `sms:${form.preferredHotline}`;
  const text = buildBookingSlipText(confirmedBooking.value);
  return `sms:${form.preferredHotline}?body=${encodeURIComponent(text)}`;
});

const activeZaloHref = computed(() => `https://zalo.me/${form.preferredHotline}`);

function validateForm(): boolean {
  Object.keys(errors).forEach((k) => delete errors[k]);

  if (!selectedPackage.value) {
    errors.package = 'Vui lòng chọn ít nhất một gói dịch vụ trước khi đặt lịch.';
  }

  if (form.customerName.trim().length < 2) {
    errors.customerName = 'Vui lòng nhập họ và tên người liên hệ.';
  }

  const normalizedPhone = form.phone.replace(/[\s.-]/g, '');
  const vnPhoneRegex = /^(0[35789]\d{8}|\+84[35789]\d{8})$/;
  if (!vnPhoneRegex.test(normalizedPhone)) {
    errors.phone = 'Số điện thoại không hợp lệ (ví dụ: 076.937.3467).';
  }

  if (form.email.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      errors.email = 'Địa chỉ email chưa đúng định dạng.';
    }
  }

  if (!eventDate.value) {
    errors.eventDate = 'Vui lòng chọn ngày tổ chức sự kiện.';
  }

  if (form.venueAddress.trim().length < 6) {
    errors.venueAddress = 'Vui lòng nhập tên nhà hàng hoặc địa chỉ thi công rạp.';
  }

  return Object.keys(errors).length === 0;
}

function submitBooking(): void {
  if (!validateForm() || !selectedPackage.value) {
    pushToast(
      'Vui lòng kiểm tra lại thông tin',
      'Một số trường bắt buộc chưa hợp lệ hoặc còn trống.',
      'warning'
    );
    return;
  }

  isSubmitting.value = true;

  window.setTimeout(() => {
    const pkg = selectedPackage.value;
    if (!pkg) {
      isSubmitting.value = false;
      return;
    }

    const methodLabel =
      CONTACT_METHODS.find((m) => m.id === form.contactMethod)?.label ?? 'Gọi điện trực tiếp';
    const noteWithContactPref = [
      `Liên hệ ưu tiên: ${methodLabel} · ${form.callbackWindow} · Hotline ${activeHotlineObj.value.display}`,
      form.notes.trim(),
    ]
      .filter(Boolean)
      .join(' | ');

    const record: BookingRecord = {
      bookingCode: generateBookingCode(),
      createdAt: new Date().toLocaleString('vi-VN'),
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      eventDate: eventDate.value,
      venueAddress: form.venueAddress.trim(),
      eventCategory: selectedEventCategory.value,
      notes: noteWithContactPref,
      packageName: pkg.name,
      tableCount: tableCount.value,
      rentalDays: rentalDays.value,
      deliveryZoneLabel: selectedDeliveryZone.value.label,
      addonsSummary: itemizedAddons.value.map((item) => ({
        name: item.addon.name,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
      subtotal: subtotalBeforeVat.value,
      vatAmount: vatAmount.value,
      totalAmount: grandTotal.value,
      depositAmount: depositAmount.value,
    };

    saveBookingRecord(record);
    confirmedBooking.value = record;
    isSubmitting.value = false;

    pushToast(
      `Đã tạo mã đặt lịch ${record.bookingCode}`,
      `Chạm "Gọi ngay" hoặc "Gửi qua Zalo / SMS" để gửi trực tiếp tới ${activeHotlineObj.value.display}.`,
      'success',
      5000
    );
  }, 500);
}

async function copyAndPrepareZalo(customText?: string): Promise<void> {
  const payload =
    customText ??
    (confirmedBooking.value ? buildBookingSlipText(confirmedBooking.value) : formatQuoteAsText());

  try {
    await navigator.clipboard.writeText(payload);
    pushToast(
      'Đã sao chép nội dung đặt lịch',
      `Bạn chỉ cần dán trực tiếp vào khung chat Zalo ${activeHotlineObj.value.display}.`,
      'success',
      4500
    );
  } catch {
    pushToast(
      'Đang mở Zalo kỹ thuật viên',
      `Vui lòng gửi mã đặt lịch tới ${activeHotlineObj.value.display}.`,
      'info'
    );
  }
}

async function copyBookingCode(code: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(code);
    pushToast('Đã sao chép mã đặt lịch', code, 'success');
  } catch {
    pushToast('Mã đặt lịch của bạn', code, 'info');
  }
}

function startNewBooking(): void {
  confirmedBooking.value = null;
  form.notes = '';
}
</script>

<template>
  <section id="booking" class="border-t border-white/10 bg-[#09090B]/55 py-16 sm:py-28">
    <div class="mx-auto max-w-[1280px] px-5 sm:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="text-xs font-medium tracking-[0.14em] text-[#F59E0B]">
            05 · Đặt lịch & Liên hệ Số điện thoại
          </p>
          <h2 class="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F5]">
            Đặt lịch nhanh hoặc gọi trực tiếp kỹ thuật viên
          </h2>
          <p class="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
            Gửi thông tin giữ lịch kèm bảng dự toán hoặc liên hệ thẳng qua điện thoại, Zalo và SMS để xác nhận lịch trống ngay lập tức.
          </p>
        </div>

        <!-- Instant 1-Tap Hotline Call Bar -->
        <div class="flex flex-wrap items-center gap-2.5">
          <a
            href="tel:0769373467"
            class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 font-mono text-sm font-semibold text-[#09090B] tabular-nums transition-transform duration-150 hover:bg-[#D97706] active:scale-[0.98]"
          >
            <PhoneCall class="h-4 w-4 shrink-0" />
            <span>076.937.3467</span>
          </a>
          <a
            href="tel:0879635979"
            class="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111114] px-4 font-mono text-sm font-semibold text-[#F5F5F5] tabular-nums transition-colors duration-150 hover:border-[#F59E0B]/60 active:scale-[0.98]"
          >
            <Phone class="h-4 w-4 shrink-0 text-[#F59E0B]" />
            <span>087.963.5979</span>
          </a>
        </div>
      </div>

      <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <!-- Left: Booking Form or Confirmation Receipt -->
        <div class="lg:col-span-7 rounded-xl border border-white/10 bg-[#111114] p-5 sm:p-8">
          <!-- Confirmed Receipt State with Direct Phone / SMS / Zalo Actions -->
          <div v-if="confirmedBooking" class="space-y-6">
            <div class="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div class="flex items-start gap-3">
                <CheckCircle2 class="mt-0.5 h-6 w-6 shrink-0 text-[#F59E0B]" />
                <div>
                  <p class="text-xs font-medium text-[#F59E0B]">Đã tạo phiếu giữ lịch</p>
                  <h3 class="mt-1 text-xl font-semibold text-[#F5F5F5]">
                    Mã đặt lịch:
                    <span class="font-mono tabular-nums">{{ confirmedBooking.bookingCode }}</span>
                  </h3>
                </div>
              </div>

              <button
                type="button"
                class="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-[#16161A] px-3.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 cursor-pointer"
                @click="copyBookingCode(confirmedBooking.bookingCode)"
              >
                <Copy class="h-3.5 w-3.5" />
                <span>Sao chép mã</span>
              </button>
            </div>

            <!-- Immediate Phone / SMS / Zalo Handoff Actions -->
            <div class="rounded-lg border border-[#F59E0B]/30 bg-[#16161A] p-4">
              <p class="text-xs font-medium text-[#F59E0B]">
                Gửi trực tiếp tới số điện thoại Lâm Thức Sound & Light để chốt lịch ngay
              </p>
              <div class="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <a
                  :href="`tel:${form.preferredHotline}`"
                  class="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-3.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] active:scale-[0.98]"
                >
                  <PhoneCall class="h-4 w-4 shrink-0" />
                  <span class="font-mono tabular-nums">Gọi {{ activeHotlineObj.display }}</span>
                </a>

                <a
                  :href="confirmedSmsHref"
                  class="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111114] px-3.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 active:scale-[0.98]"
                >
                  <MessageSquare class="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>Gửi đơn qua SMS</span>
                </a>

                <a
                  :href="activeZaloHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111114] px-3.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60 active:scale-[0.98]"
                  @click="copyAndPrepareZalo()"
                >
                  <ExternalLink class="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>Sao chép & mở Zalo</span>
                </a>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <p class="text-xs text-[#A1A1AA]">Người liên hệ</p>
                <p class="mt-1 font-medium text-[#F5F5F5]">{{ confirmedBooking.customerName }}</p>
                <p class="font-mono text-xs text-[#A1A1AA] tabular-nums">{{ confirmedBooking.phone }}</p>
              </div>
              <div>
                <p class="text-xs text-[#A1A1AA]">Ngày & địa điểm</p>
                <p class="mt-1 font-mono font-medium text-[#F5F5F5] tabular-nums">
                  {{ formatShortDate(confirmedBooking.eventDate) }} · {{ confirmedBooking.rentalDays }} ngày
                </p>
                <p class="text-xs text-[#A1A1AA]">{{ confirmedBooking.venueAddress }}</p>
              </div>
            </div>

            <div class="rounded-lg border border-white/10 bg-[#16161A] p-4 space-y-2.5 text-sm">
              <div class="flex items-baseline justify-between gap-3">
                <span class="font-medium text-[#F5F5F5]">{{ confirmedBooking.packageName }}</span>
                <span class="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {{ confirmedBooking.tableCount }} bàn
                </span>
              </div>

              <div
                v-for="(item, idx) in confirmedBooking.addonsSummary"
                :key="idx"
                class="flex items-baseline justify-between gap-3 text-xs text-[#A1A1AA]"
              >
                <span>+ {{ item.name }} ×{{ item.quantity }}</span>
                <span class="font-mono tabular-nums">{{ formatVnd(item.lineTotal) }}</span>
              </div>

              <div class="flex items-baseline justify-between gap-3 border-t border-white/10 pt-3">
                <span class="text-xs text-[#A1A1AA]">Tổng dự toán</span>
                <span class="font-mono text-lg font-semibold text-[#F59E0B] tabular-nums">
                  {{ formatVnd(confirmedBooking.totalAmount) }}
                </span>
              </div>

              <div class="flex items-baseline justify-between gap-3 text-xs">
                <span class="text-[#A1A1AA]">Đặt cọc giữ lịch đề xuất (30%)</span>
                <span class="font-mono font-medium text-[#F5F5F5] tabular-nums">
                  {{ formatVnd(confirmedBooking.depositAmount) }}
                </span>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3">
              <p class="text-xs text-[#A1A1AA]">
                Kỹ thuật viên Lâm Thức Sound & Light sẽ gọi xác nhận lịch và khảo sát thực tế.
              </p>
              <button
                type="button"
                class="h-10 rounded-lg border border-white/15 bg-[#16161A] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-white/30 cursor-pointer"
                @click="startNewBooking"
              >
                Tạo lịch đặt khác
              </button>
            </div>
          </div>

          <!-- Booking Input Form -->
          <form v-else class="space-y-5" novalidate @submit.prevent="submitBooking">
            <div
              v-if="!hasValidPackage"
              class="flex flex-col gap-3 rounded-lg border border-amber-500/40 bg-[#16161A] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p class="text-xs text-[#F5F5F5]">
                Bạn chưa chọn gói dịch vụ trong bảng dự toán.
              </p>
              <button
                type="button"
                class="h-9 rounded-lg bg-[#F59E0B] px-3.5 text-xs font-semibold text-[#09090B] hover:bg-[#D97706] whitespace-nowrap cursor-pointer"
                @click="selectPackage('pkg-signature')"
              >
                Chọn Gói Sân Khấu Chuẩn
              </button>
            </div>

            <!-- Select Target Hotline & Preferred Contact Channel -->
            <div class="grid grid-cols-1 gap-4 rounded-lg border border-white/10 bg-[#16161A]/60 p-4 sm:grid-cols-2">
              <div>
                <p class="text-xs font-medium text-[#A1A1AA]">Chọn số hotline tiếp nhận</p>
                <div class="mt-2 grid grid-cols-2 gap-2">
                  <button
                    v-for="line in HOTLINES"
                    :key="line.id"
                    type="button"
                    class="h-10 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer"
                    :class="
                      form.preferredHotline === line.id
                        ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F5F5F5]'
                        : 'border-white/10 bg-[#111114] text-[#A1A1AA] hover:text-[#F5F5F5]'
                    "
                    @click="form.preferredHotline = line.id"
                  >
                    {{ line.display }}
                  </button>
                </div>
              </div>

              <div>
                <p class="text-xs font-medium text-[#A1A1AA]">Hình thức liên hệ lại</p>
                <div class="mt-2 grid grid-cols-3 gap-1.5">
                  <button
                    v-for="method in CONTACT_METHODS"
                    :key="method.id"
                    type="button"
                    class="h-10 rounded-lg border px-2 text-[11px] font-medium transition-colors cursor-pointer"
                    :class="
                      form.contactMethod === method.id
                        ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F5F5F5]'
                        : 'border-white/10 bg-[#111114] text-[#A1A1AA] hover:text-[#F5F5F5]'
                    "
                    @click="form.contactMethod = method.id"
                  >
                    {{ method.label.split(' ')[0] === 'Gọi' ? 'Gọi điện' : method.label.split(' ')[0] === 'Nhắn' ? 'Zalo' : 'SMS' }}
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <!-- Customer Name -->
              <div>
                <label for="booking-name" class="block text-xs font-medium text-[#A1A1AA]">
                  Họ và tên <span class="text-[#F59E0B]">*</span>
                </label>
                <div class="relative mt-2">
                  <User
                    class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  />
                  <input
                    id="booking-name"
                    v-model="form.customerName"
                    type="text"
                    autocomplete="name"
                    placeholder="Nguyễn Minh Khang"
                    class="h-11 w-full rounded-lg border bg-[#16161A] pl-10 pr-3 text-sm text-[#F5F5F5] placeholder:text-[#A1A1AA]/50 transition-colors"
                    :class="errors.customerName ? 'border-red-500/70' : 'border-white/10 focus:border-[#F59E0B]'"
                  />
                </div>
                <p v-if="errors.customerName" class="mt-1.5 text-xs text-red-400">
                  {{ errors.customerName }}
                </p>
              </div>

              <!-- Phone -->
              <div>
                <label for="booking-phone" class="block text-xs font-medium text-[#A1A1AA]">
                  Số điện thoại của bạn (Zalo) <span class="text-[#F59E0B]">*</span>
                </label>
                <div class="relative mt-2">
                  <Phone
                    class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  />
                  <input
                    id="booking-phone"
                    v-model="form.phone"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    placeholder="076.937.3467"
                    class="h-11 w-full rounded-lg border bg-[#16161A] pl-10 pr-3 font-mono text-sm text-[#F5F5F5] placeholder:text-[#A1A1AA]/50 tabular-nums transition-colors"
                    :class="errors.phone ? 'border-red-500/70' : 'border-white/10 focus:border-[#F59E0B]'"
                  />
                </div>
                <p v-if="errors.phone" class="mt-1.5 text-xs text-red-400">
                  {{ errors.phone }}
                </p>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <!-- Callback Time Window -->
              <div>
                <label for="booking-window" class="block text-xs font-medium text-[#A1A1AA]">
                  Khung giờ nhận cuộc gọi tư vấn
                </label>
                <select
                  id="booking-window"
                  v-model="form.callbackWindow"
                  class="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#16161A] px-3.5 text-sm text-[#F5F5F5] focus:border-[#F59E0B]"
                >
                  <option
                    v-for="win in CALLBACK_WINDOWS"
                    :key="win"
                    :value="win"
                    class="bg-[#111114]"
                  >
                    {{ win }}
                  </option>
                </select>
              </div>

              <!-- Event Date Synced -->
              <div>
                <label for="booking-date" class="block text-xs font-medium text-[#A1A1AA]">
                  Ngày tổ chức <span class="text-[#F59E0B]">*</span>
                </label>
                <div class="relative mt-2">
                  <Calendar
                    class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  />
                  <input
                    id="booking-date"
                    v-model="eventDate"
                    type="date"
                    :min="minDate"
                    class="h-11 w-full rounded-lg border border-white/10 bg-[#16161A] pl-10 pr-3 font-mono text-sm text-[#F5F5F5] tabular-nums focus:border-[#F59E0B]"
                  />
                </div>
                <p v-if="errors.eventDate" class="mt-1.5 text-xs text-red-400">
                  {{ errors.eventDate }}
                </p>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <!-- Event Type -->
              <div>
                <label for="booking-category" class="block text-xs font-medium text-[#A1A1AA]">
                  Loại hình sự kiện
                </label>
                <select
                  id="booking-category"
                  v-model="selectedEventCategory"
                  class="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#16161A] px-3.5 text-sm text-[#F5F5F5] focus:border-[#F59E0B]"
                >
                  <option
                    v-for="opt in categoryOptions"
                    :key="opt.id"
                    :value="opt.id"
                    class="bg-[#111114]"
                  >
                    {{ opt.label }}
                  </option>
                </select>
              </div>

              <!-- Venue Address -->
              <div>
                <label for="booking-venue" class="block text-xs font-medium text-[#A1A1AA]">
                  Địa điểm / Nhà hàng / Địa chỉ rạp <span class="text-[#F59E0B]">*</span>
                </label>
                <div class="relative mt-2">
                  <MapPin
                    class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  />
                  <input
                    id="booking-venue"
                    v-model="form.venueAddress"
                    type="text"
                    placeholder="Số nhà, đường, quận hoặc tên nhà hàng"
                    class="h-11 w-full rounded-lg border bg-[#16161A] pl-10 pr-3 text-sm text-[#F5F5F5] placeholder:text-[#A1A1AA]/50 transition-colors"
                    :class="errors.venueAddress ? 'border-red-500/70' : 'border-white/10 focus:border-[#F59E0B]'"
                  />
                </div>
                <p v-if="errors.venueAddress" class="mt-1.5 text-xs text-red-400">
                  {{ errors.venueAddress }}
                </p>
              </div>
            </div>

            <!-- Technical Notes -->
            <div>
              <label for="booking-notes" class="block text-xs font-medium text-[#A1A1AA]">
                Ghi chú kỹ thuật (giờ đón khách, kích thước rạp, yêu cầu màu đèn)
              </label>
              <textarea
                id="booking-notes"
                v-model="form.notes"
                rows="3"
                placeholder="Ví dụ: Đón khách lúc 18:00, rạp rộng 8m×20m, cần chạy tông Đỏ - Hồng - Xanh dương lúc biểu diễn."
                class="mt-2 w-full rounded-lg border border-white/10 bg-[#16161A] p-3.5 text-sm text-[#F5F5F5] placeholder:text-[#A1A1AA]/50 focus:border-[#F59E0B]"
              />
            </div>

            <div class="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex flex-wrap items-center gap-2">
                <a
                  :href="quickSmsHref"
                  class="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#16161A] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60"
                >
                  <MessageSquare class="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Gửi nhanh qua SMS</span>
                </a>
                <a
                  :href="activeZaloHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#16161A] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F59E0B]/60"
                  @click="copyAndPrepareZalo(formatQuoteAsText())"
                >
                  <ExternalLink class="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Gửi qua Zalo</span>
                </a>
              </div>

              <button
                type="submit"
                :disabled="isSubmitting || !hasValidPackage"
                class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-6 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#D97706] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Loader2 v-if="isSubmitting" class="h-4 w-4 animate-spin" />
                <span>{{ isSubmitting ? 'Đang tạo mã giữ lịch...' : 'Xác nhận đặt lịch' }}</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Right: Synced Configuration Summary & Direct Phone Card -->
        <div class="lg:col-span-5 space-y-6">
          <!-- Direct Contact Block with Official Logo & Real Hotlines -->
          <div class="rounded-xl border border-white/10 bg-[#111114] p-6">
            <div class="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p class="text-xs font-medium text-[#F59E0B]">Liên hệ số điện thoại trực tiếp</p>
                <h3 class="mt-0.5 text-base font-semibold text-[#F5F5F5]">Lâm Thức Sound & Light</h3>
              </div>
              <img
                src="/assets/aistudio/4e3beb37ce934ecd1782_4db3626d.jpg"
                alt="Logo Lâm Thức Sound & Light"
                referrerpolicy="no-referrer"
                class="h-14 w-auto rounded object-contain mix-blend-lighten"
              />
            </div>

            <div class="mt-4 space-y-3">
              <div
                v-for="line in HOTLINES"
                :key="`card-${line.id}`"
                class="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#16161A] px-3.5 py-3"
              >
                <div>
                  <p class="text-[11px] text-[#A1A1AA]">{{ line.label }}</p>
                  <a
                    :href="`tel:${line.id}`"
                    class="mt-0.5 block font-mono text-base font-semibold text-[#F5F5F5] tabular-nums hover:text-[#F59E0B]"
                  >
                    {{ line.display }}
                  </a>
                </div>
                <div class="flex items-center gap-1.5">
                  <a
                    :href="`tel:${line.id}`"
                    class="inline-flex h-9 items-center gap-1 rounded-md bg-[#F59E0B] px-3 text-xs font-semibold text-[#09090B] hover:bg-[#D97706]"
                  >
                    <Phone class="h-3.5 w-3.5" />
                    <span>Gọi</span>
                  </a>
                  <a
                    :href="`https://zalo.me/${line.id}`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex h-9 items-center rounded-md border border-white/15 bg-[#111114] px-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#F59E0B]/60"
                    @click="copyAndPrepareZalo(formatQuoteAsText())"
                  >
                    Zalo
                  </a>
                </div>
              </div>

              <div class="flex items-center justify-between gap-3 pt-1 text-xs">
                <span class="text-[#A1A1AA]">Giờ tiếp nhận & khảo sát</span>
                <span class="font-mono text-[#F5F5F5]/90 tabular-nums">
                  08:00 – 22:00 (Thứ 2 – CN)
                </span>
              </div>
            </div>
          </div>

          <!-- Synced Configuration Summary -->
          <div class="rounded-xl border border-white/10 bg-[#111114] p-6">
            <p class="text-xs font-medium text-[#F59E0B]">Cấu hình đang đồng bộ</p>
            <div v-if="selectedPackage" class="mt-3 space-y-3">
              <h3 class="text-lg font-semibold text-[#F5F5F5]">{{ selectedPackage.name }}</h3>
              <p class="text-xs text-[#A1A1AA] tabular-nums">
                {{ formatShortDate(eventDate) }} · {{ tableCount }} bàn · {{ rentalDays }} ngày · {{ selectedDeliveryZone.label }}
              </p>

              <div class="border-t border-white/10 pt-3 space-y-1.5 text-xs text-[#A1A1AA]">
                <div><span class="text-[#F5F5F5]">Ánh sáng:</span> {{ selectedPackage.lightingSummary }}</div>
                <div><span class="text-[#F5F5F5]">Âm thanh:</span> {{ selectedPackage.soundSummary }}</div>
                <div><span class="text-[#F5F5F5]">Khung & Trần:</span> {{ selectedPackage.trussSummary }}</div>
              </div>

              <div class="flex items-baseline justify-between border-t border-white/10 pt-4">
                <span class="text-xs text-[#A1A1AA]">Tổng chi phí dự toán</span>
                <span class="font-mono text-xl font-semibold text-[#F59E0B] tabular-nums">
                  {{ formatVnd(grandTotal) }}
                </span>
              </div>
            </div>
            <p v-else class="mt-2 text-xs text-[#A1A1AA]">
              Chưa có gói dịch vụ nào được chọn.
            </p>
          </div>

          <!-- Saved Bookings History -->
          <div
            v-if="savedBookings.length > 0"
            class="rounded-xl border border-white/10 bg-[#111114] p-6"
          >
            <h3 class="text-sm font-semibold text-[#F5F5F5]">
              Lịch đặt gần đây trên thiết bị này ({{ savedBookings.length }})
            </h3>
            <div class="mt-3 divide-y divide-white/10">
              <div
                v-for="item in savedBookings.slice(0, 3)"
                :key="item.bookingCode"
                class="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div class="min-w-0">
                  <p class="font-mono font-semibold text-[#F59E0B] tabular-nums">
                    {{ item.bookingCode }}
                  </p>
                  <p class="mt-0.5 truncate text-[#F5F5F5]">{{ item.packageName }}</p>
                  <p class="text-[#A1A1AA] tabular-nums">
                    {{ formatShortDate(item.eventDate) }} · {{ item.tableCount }} bàn
                  </p>
                </div>
                <div class="text-right shrink-0">
                  <p class="font-mono font-medium text-[#F5F5F5] tabular-nums">
                    {{ formatVnd(item.totalAmount) }}
                  </p>
                  <button
                    type="button"
                    class="mt-1 text-[11px] text-[#F59E0B] hover:underline cursor-pointer"
                    @click="copyAndPrepareZalo(buildBookingSlipText(item))"
                  >
                    Sao chép đơn
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
