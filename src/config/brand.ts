import type { ContactChannel, Locale } from '@/types/domain';

export interface BrandConfig {
  readonly appName: string;
  readonly shortName: string;
  readonly defaultLocale: Locale;
  readonly supportedLocales: readonly Locale[];
  readonly defaultCitySlug: string;
  readonly timezone: 'Asia/Yerevan';
  readonly contactChannels: readonly ContactChannel[];
  readonly onlinePaymentsEnabled: false;
  readonly subscription: {
    readonly monthlyFeeAmd: number;
    readonly currency: 'AMD';
    readonly onboardingMonthFree: true;
    readonly gracePeriodDays: {
      readonly startDay: 1;
      readonly endDay: 15;
    };
    readonly restrictedFromDay: 16;
    readonly hiddenFromFollowingMonthDay: 1;
  };
}

const envAppName = import.meta.env.VITE_APP_NAME as string | undefined;
const envDefaultCity = import.meta.env.VITE_DEFAULT_CITY_SLUG as string | undefined;
const envDefaultLocale = import.meta.env.VITE_DEFAULT_LOCALE as string | undefined;

const resolvedDefaultLocale: Locale =
  envDefaultLocale === 'ru' || envDefaultLocale === 'en' || envDefaultLocale === 'hy'
    ? envDefaultLocale
    : 'hy';

/**
 * Centralized platform configuration.
 * Change `appName`, `defaultCitySlug`, or `subscription` values here (or via env)
 * without touching feature modules.
 */
export const BRAND_CONFIG: BrandConfig = {
  appName: envAppName && envAppName.trim().length > 0 ? envAppName.trim() : 'BERD MARKET',
  shortName: 'BM',
  defaultLocale: resolvedDefaultLocale,
  supportedLocales: ['hy', 'ru', 'en'],
  defaultCitySlug:
    envDefaultCity && envDefaultCity.trim().length > 0 ? envDefaultCity.trim() : 'berd',
  timezone: 'Asia/Yerevan',
  contactChannels: ['phone', 'whatsapp'],
  onlinePaymentsEnabled: false,
  subscription: {
    monthlyFeeAmd: 2000,
    currency: 'AMD',
    onboardingMonthFree: true,
    gracePeriodDays: {
      startDay: 1,
      endDay: 15,
    },
    restrictedFromDay: 16,
    hiddenFromFollowingMonthDay: 1,
  },
};

export const LOCALE_LABELS: Record<Locale, { code: string; nativeName: string }> = {
  hy: { code: 'HY', nativeName: 'Հայերեն' },
  ru: { code: 'RU', nativeName: 'Русский' },
  en: { code: 'EN', nativeName: 'English' },
};
