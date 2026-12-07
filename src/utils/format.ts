export function formatVnd(amount: number): string {
  const safe = Math.round(amount);
  return `${new Intl.NumberFormat('vi-VN').format(safe)} ₫`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return 'Chưa chọn ngày';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getDefaultEventDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMinEventDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isWeekendDate(isoDate: string): boolean {
  if (!isoDate) return false;
  const date = new Date(`${isoDate}T12:00:00`);
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `LT-${year}-${randomDigits}`;
}
