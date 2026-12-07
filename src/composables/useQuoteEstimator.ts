import { computed, ref } from 'vue';
import { ADDON_ITEMS, DELIVERY_ZONES, LIGHTING_THEMES, SERVICE_PACKAGES } from '@/data/catalog';
import {
  BookingRecord,
  DeliveryZoneId,
  EventCategory,
  LightingThemeId,
  SelectedAddon,
} from '@/types/stage';
import { formatShortDate, formatVnd, getDefaultEventDate, isWeekendDate } from '@/utils/format';

const BOOKINGS_STORAGE_KEY = 'obsidian_stage_bookings_v1';

// Shared singleton reactive state across Hero, Projects, Package Estimator, Mobile Bar, and Booking Form
const activeLightingThemeId = ref<LightingThemeId>(LightingThemeId.REFERENCE);
const selectedEventCategory = ref<EventCategory>(EventCategory.WEDDING);
const selectedPackageId = ref<string>('pkg-signature');
const tableCount = ref<number>(25);
const rentalDays = ref<number>(1);
const eventDate = ref<string>(getDefaultEventDate());
const deliveryZoneId = ref<DeliveryZoneId>(DeliveryZoneId.INNER_CITY);
const includeVat = ref<boolean>(false);
const selectedAddons = ref<SelectedAddon[]>([
  { addonId: 'addon-haze', quantity: 1 },
]);
const mobileQuoteDrawerOpen = ref<boolean>(false);

function loadSavedBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const savedBookings = ref<BookingRecord[]>(loadSavedBookings());

export function useQuoteEstimator() {
  const activeLightingTheme = computed(() => {
    return (
      LIGHTING_THEMES.find((theme) => theme.id === activeLightingThemeId.value) ??
      LIGHTING_THEMES[0]
    );
  });

  const selectedPackage = computed(() => {
    return (
      SERVICE_PACKAGES.find((pkg) => pkg.id === selectedPackageId.value) ?? null
    );
  });

  const selectedDeliveryZone = computed(() => {
    return (
      DELIVERY_ZONES.find((zone) => zone.id === deliveryZoneId.value) ??
      DELIVERY_ZONES[0]
    );
  });

  const isWeekendEvent = computed(() => isWeekendDate(eventDate.value));

  const extraDaysCount = computed(() => Math.max(0, rentalDays.value - 1));

  // Standard event industry pricing: Day 1 = 100%, each additional day = 60% of daily equipment rate
  const packageBasePrice = computed(() => selectedPackage.value?.basePrice ?? 0);

  const packageExtraDaysFee = computed(() => {
    if (!selectedPackage.value || extraDaysCount.value === 0) return 0;
    return Math.round(selectedPackage.value.basePrice * 0.6 * extraDaysCount.value);
  });

  // Transparent acoustic scale adjustment when table count exceeds package optimal coverage
  const oversizedTablesCount = computed(() => {
    if (!selectedPackage.value) return 0;
    return Math.max(0, tableCount.value - selectedPackage.value.maxTables);
  });

  const acousticScaleFee = computed(() => {
    if (oversizedTablesCount.value <= 0) return 0;
    // +1,500,000 VND per extra 10 tables block for additional delay speakers & cabling
    const blocks = Math.ceil(oversizedTablesCount.value / 10);
    return blocks * 1500000;
  });

  const recommendedUpgradePackage = computed(() => {
    if (oversizedTablesCount.value <= 0) return null;
    return (
      SERVICE_PACKAGES.find(
        (pkg) => pkg.maxTables >= tableCount.value && pkg.id !== selectedPackageId.value
      ) ?? null
    );
  });

  const itemizedAddons = computed(() => {
    const dayMultiplier = 1 + extraDaysCount.value * 0.6;
    return selectedAddons.value
      .map((entry) => {
        const addon = ADDON_ITEMS.find((item) => item.id === entry.addonId);
        if (!addon || entry.quantity <= 0) return null;
        const singleDayTotal = addon.unitPrice * entry.quantity;
        const lineTotal = Math.round(singleDayTotal * dayMultiplier);
        return {
          addon,
          quantity: entry.quantity,
          singleDayTotal,
          lineTotal,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  });

  const addonsTotal = computed(() => {
    return itemizedAddons.value.reduce((sum, item) => sum + item.lineTotal, 0);
  });

  const deliveryFee = computed(() => selectedDeliveryZone.value.fee);

  const subtotalBeforeVat = computed(() => {
    if (!selectedPackage.value) return 0;
    return (
      packageBasePrice.value +
      packageExtraDaysFee.value +
      acousticScaleFee.value +
      addonsTotal.value +
      deliveryFee.value
    );
  });

  const vatAmount = computed(() => {
    if (!includeVat.value) return 0;
    return Math.round(subtotalBeforeVat.value * 0.08);
  });

  const grandTotal = computed(() => subtotalBeforeVat.value + vatAmount.value);

  const depositAmount = computed(() => Math.round(grandTotal.value * 0.3));

  function setLightingTheme(themeId: LightingThemeId): void {
    activeLightingThemeId.value = themeId;
  }

  function selectEventCategory(category: EventCategory): void {
    selectedEventCategory.value = category;
    if (category === EventCategory.BIRTHDAY) {
      activeLightingThemeId.value = LightingThemeId.BIRTHDAY;
    } else if (category === EventCategory.WEDDING) {
      activeLightingThemeId.value = LightingThemeId.WEDDING;
    } else if (category === EventCategory.CORPORATE) {
      activeLightingThemeId.value = LightingThemeId.CORPORATE;
    }
  }

  function selectPackage(packageId: string): void {
    selectedPackageId.value = packageId;
    const pkg = SERVICE_PACKAGES.find((item) => item.id === packageId);
    if (pkg) {
      activeLightingThemeId.value = pkg.lightingThemeId;
    }
  }

  function clearPackage(): void {
    selectedPackageId.value = '';
    selectedAddons.value = [];
  }

  function getAddonQuantity(addonId: string): number {
    return selectedAddons.value.find((item) => item.addonId === addonId)?.quantity ?? 0;
  }

  function toggleAddon(addonId: string): void {
    const existing = selectedAddons.value.find((item) => item.addonId === addonId);
    if (existing) {
      selectedAddons.value = selectedAddons.value.filter((item) => item.addonId !== addonId);
    } else {
      selectedAddons.value = [...selectedAddons.value, { addonId, quantity: 1 }];
    }
  }

  function setAddonQuantity(addonId: string, nextQty: number): void {
    const addon = ADDON_ITEMS.find((item) => item.id === addonId);
    if (!addon) return;
    const clamped = Math.max(0, Math.min(addon.maxQty, nextQty));
    if (clamped === 0) {
      selectedAddons.value = selectedAddons.value.filter((item) => item.addonId !== addonId);
      return;
    }
    const exists = selectedAddons.value.some((item) => item.addonId === addonId);
    if (exists) {
      selectedAddons.value = selectedAddons.value.map((item) =>
        item.addonId === addonId ? { ...item, quantity: clamped } : item
      );
    } else {
      selectedAddons.value = [...selectedAddons.value, { addonId, quantity: clamped }];
    }
  }

  function setTableCount(next: number): void {
    tableCount.value = Math.max(5, Math.min(100, Math.round(next)));
  }

  function setRentalDays(next: number): void {
    rentalDays.value = Math.max(1, Math.min(7, Math.round(next)));
  }

  function applyProjectPreset(
    packageId: string,
    tables: number,
    themeId: LightingThemeId,
    category: EventCategory
  ): void {
    selectedPackageId.value = packageId;
    tableCount.value = tables;
    activeLightingThemeId.value = themeId;
    if (category !== EventCategory.ALL) {
      selectedEventCategory.value = category;
    }
  }

  function resetQuote(): void {
    selectedPackageId.value = 'pkg-signature';
    selectedEventCategory.value = EventCategory.WEDDING;
    activeLightingThemeId.value = LightingThemeId.REFERENCE;
    tableCount.value = 25;
    rentalDays.value = 1;
    eventDate.value = getDefaultEventDate();
    deliveryZoneId.value = DeliveryZoneId.INNER_CITY;
    includeVat.value = false;
    selectedAddons.value = [{ addonId: 'addon-haze', quantity: 1 }];
  }

  function formatQuoteAsText(): string {
    if (!selectedPackage.value) {
      return 'LÂM THỨC SOUND & LIGHT — Chưa có gói dịch vụ nào được chọn.';
    }
    const lines: string[] = [
      'BẢNG DỰ TOÁN DỊCH VỤ ÂM THANH & ÁNH SÁNG — LÂM THỨC SOUND & LIGHT',
      'Hotline / Zalo: 076.937.3467 - 087.963.5979',
      '------------------------------------------------------------',
      `Gói dịch vụ: ${selectedPackage.value.name}`,
      `Ngày tổ chức dự kiến: ${formatShortDate(eventDate.value)}`,
      `Quy mô tiệc: ${tableCount.value} bàn · Thời gian thuê: ${rentalDays.value} ngày`,
      `Khu vực thi công: ${selectedDeliveryZone.value.label}`,
      '',
      `1. Gói cơ bản (Ngày 1): ${formatVnd(packageBasePrice.value)}`,
    ];

    if (packageExtraDaysFee.value > 0) {
      lines.push(
        `2. Phụ thu thêm ${extraDaysCount.value} ngày (60%/ngày): ${formatVnd(packageExtraDaysFee.value)}`
      );
    }
    if (acousticScaleFee.value > 0) {
      lines.push(
        `• Mở rộng loa phủ âm (+${oversizedTablesCount.value} bàn vượt chuẩn): ${formatVnd(acousticScaleFee.value)}`
      );
    }
    if (itemizedAddons.value.length > 0) {
      lines.push('', 'Thiết bị bổ sung:');
      for (const item of itemizedAddons.value) {
        lines.push(`- ${item.addon.name} (×${item.quantity}): ${formatVnd(item.lineTotal)}`);
      }
    }
    lines.push(
      '',
      `Vận chuyển & thi công: ${deliveryFee.value === 0 ? 'Miễn phí' : formatVnd(deliveryFee.value)}`,
      `Tạm tính: ${formatVnd(subtotalBeforeVat.value)}`
    );
    if (includeVat.value) {
      lines.push(`Thuế GTGT (VAT 8%): ${formatVnd(vatAmount.value)}`);
    }
    lines.push(
      `TỔNG CỘNG DỰ TOÁN: ${formatVnd(grandTotal.value)}`,
      `Đặt cọc giữ lịch (30%): ${formatVnd(depositAmount.value)}`
    );
    return lines.join('\n');
  }

  function saveBookingRecord(record: BookingRecord): void {
    savedBookings.value = [record, ...savedBookings.value].slice(0, 10);
    try {
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(savedBookings.value));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }

  return {
    activeLightingThemeId,
    activeLightingTheme,
    selectedEventCategory,
    selectedPackageId,
    selectedPackage,
    tableCount,
    rentalDays,
    extraDaysCount,
    eventDate,
    isWeekendEvent,
    deliveryZoneId,
    selectedDeliveryZone,
    includeVat,
    selectedAddons,
    itemizedAddons,
    packageBasePrice,
    packageExtraDaysFee,
    oversizedTablesCount,
    acousticScaleFee,
    recommendedUpgradePackage,
    addonsTotal,
    deliveryFee,
    subtotalBeforeVat,
    vatAmount,
    grandTotal,
    depositAmount,
    mobileQuoteDrawerOpen,
    savedBookings,
    setLightingTheme,
    selectEventCategory,
    selectPackage,
    clearPackage,
    getAddonQuantity,
    toggleAddon,
    setAddonQuantity,
    setTableCount,
    setRentalDays,
    applyProjectPreset,
    resetQuote,
    formatQuoteAsText,
    saveBookingRecord,
  };
}
