import { BRAND_CONFIG } from '@/config/brand';
import type { Locale, LocalizedText } from '@/types/domain';

export function normalizeLocale(input: string | undefined | null): Locale {
  if (input === 'hy' || input === 'ru' || input === 'en') {
    return input;
  }
  return BRAND_CONFIG.defaultLocale;
}

export function pickLocalizedText(
  text: LocalizedText | undefined,
  locale: Locale,
  fallback = '',
): string {
  if (!text) return fallback;
  return text[locale] || text[BRAND_CONFIG.defaultLocale] || text.en || fallback;
}
