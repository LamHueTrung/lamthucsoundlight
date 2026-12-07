export enum EventCategory {
  ALL = 'all',
  BIRTHDAY = 'birthday',
  WEDDING = 'wedding',
  CORPORATE = 'corporate',
}

export enum LightingThemeId {
  REFERENCE = 'reference',
  BIRTHDAY = 'birthday',
  WEDDING = 'wedding',
  CORPORATE = 'corporate',
}

export enum DeliveryZoneId {
  INNER_CITY = 'inner_city',
  SUBURBAN = 'suburban',
  NEARBY_PROVINCE = 'nearby_province',
}

export interface LightingTheme {
  id: LightingThemeId;
  name: string;
  eventLabel: string;
  description: string;
  parSequence: [string, string, string];
  beamColors: [string, string];
  ambientTint: string;
  starTint: string;
}

export interface EquipmentSpec {
  name: string;
  quantity: string;
  powerOrSpec: string;
  role: string;
}

export interface ServiceDetail {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  specs: EquipmentSpec[];
}

export interface ProjectCase {
  id: string;
  title: string;
  category: EventCategory;
  categoryLabel: string;
  location: string;
  dateLabel: string;
  guestCapacity: string;
  tableCount: number;
  image: string;
  gallery?: string[];
  summary: string;
  lightingThemeId: LightingThemeId;
  recommendedPackageId: string;
  highlights: string[];
  equipmentUsed: string[];
}

export interface ServicePackage {
  id: string;
  name: string;
  tierLabel: string;
  suitableFor: EventCategory[];
  recommendedTablesLabel: string;
  minTables: number;
  maxTables: number;
  basePrice: number;
  summary: string;
  isSignatureVideoRig?: boolean;
  lightingSummary: string;
  soundSummary: string;
  trussSummary: string;
  specs: string[];
  lightingThemeId: LightingThemeId;
}

export interface AddonItem {
  id: string;
  name: string;
  category: 'lighting' | 'sound' | 'stage' | 'crew';
  categoryLabel: string;
  unitLabel: string;
  unitPrice: number;
  maxQty: number;
  specNote: string;
}

export interface DeliveryZone {
  id: DeliveryZoneId;
  label: string;
  description: string;
  fee: number;
}

export interface ProcessStep {
  number: string;
  title: string;
  timing: string;
  description: string;
  deliverable: string;
}

export interface SelectedAddon {
  addonId: string;
  quantity: number;
}

export interface BookingRecord {
  bookingCode: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  eventDate: string;
  venueAddress: string;
  eventCategory: EventCategory;
  notes: string;
  packageName: string;
  tableCount: number;
  rentalDays: number;
  deliveryZoneLabel: string;
  addonsSummary: Array<{ name: string; quantity: number; lineTotal: number }>;
  subtotal: number;
  vatAmount: number;
  totalAmount: number;
  depositAmount: number;
}

export interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
  variant: 'info' | 'success' | 'warning';
}
