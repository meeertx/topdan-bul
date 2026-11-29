import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ISTANBUL_DISTRICTS, MERTER_DEFAULT_COORDS } from '@/lib/constants';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  İ: 'i',
  I: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

/**
 * Türkçe karakterleri SEO uyumlu ASCII slug formatına çevirir.
 */
export function generateTurkishSlug(input: string, suffix?: string): string {
  const replaced = input
    .trim()
    .split('')
    .map((char) => TURKISH_CHAR_MAP[char] ?? char)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const base = replaced || 'firma';
  return suffix ? `${base}-${suffix}` : base;
}

/**
 * Türkiye telefon numarasını uluslararası WhatsApp formatına (905xxxxxxxxx) normalize eder.
 */
export function formatTurkishPhoneTo90(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');

  if (digits.startsWith('0090') && digits.length >= 14) {
    return digits.slice(2, 14);
  }
  if (digits.startsWith('90') && digits.length === 12) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `9${digits}`;
  }
  if (digits.length === 10 && /^[23458]/.test(digits)) {
    return `90${digits}`;
  }

  return digits;
}

/**
 * Telefon numarasını okunabilir Türkçe formatında gösterir: +90 (532) 210 44 01
 */
export function formatPhoneDisplay(rawPhone: string | null | undefined): string {
  if (!rawPhone) return '';
  const normalized = formatTurkishPhoneTo90(rawPhone);
  if (normalized.length === 12 && normalized.startsWith('90')) {
    const area = normalized.slice(2, 5);
    const p1 = normalized.slice(5, 8);
    const p2 = normalized.slice(8, 10);
    const p3 = normalized.slice(10, 12);
    return `+90 (${area}) ${p1} ${p2} ${p3}`;
  }
  return rawPhone;
}

/**
 * TopdanBul kurumsal başlangıç mesajıyla doğrudan WhatsApp sohbet linki üretir.
 */
export function buildWhatsAppUrl(params: {
  phone: string;
  companyName: string;
  customMessage?: string;
}): string {
  const normalizedPhone = formatTurkishPhoneTo90(params.phone);
  const message =
    params.customMessage ??
    `Merhaba ${params.companyName}, TopdanBul üzerinden ulaştım. Üretim / tedarik kapasiteniz ve fiyatlarınız hakkında bilgi alabilir miyim?`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Türk Lirası para birimi formatlayıcı.
 */
export function formatTRY(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Görüşülür';
  }
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Sayıları Türkçe binlik ayracıyla formatlar (ör: 12.000).
 */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '0';
  }
  return new Intl.NumberFormat('tr-TR').format(value);
}

/**
 * Tarih değerini Türkçe göreceli zaman ifadesine çevirir (ör: "3 saat önce").
 */
export function formatRelativeDate(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

  if (diffSeconds < 60) return 'Az önce';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} dk önce`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} saat önce`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} gün önce`;

  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Semt adına göre varsayılan İstanbul tekstil bölgesi koordinatlarını döndürür.
 */
export function getDistrictDefaultCoords(district: string): {
  lat: number;
  lng: number;
} {
  const found = ISTANBUL_DISTRICTS.find(
    (item) =>
      item.name.toLocaleLowerCase('tr-TR') ===
      district.trim().toLocaleLowerCase('tr-TR')
  );
  if (found) {
    return { lat: found.lat, lng: found.lng };
  }
  return MERTER_DEFAULT_COORDS;
}

/**
 * Instagram kullanıcı adını temizler (@ işaretini ve URL'yi soyar).
 */
export function sanitizeInstagramHandle(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/.*$/, '')
    .trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}
