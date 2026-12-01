import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { BRAND_CONFIG } from '@/config/brand';
import { normalizeLocale } from '@/lib/locale';
import en from '@/i18n/locales/en.json';
import hy from '@/i18n/locales/hy.json';
import ru from '@/i18n/locales/ru.json';
import type { Locale } from '@/types/domain';

const LOCALE_STORAGE_KEY = 'berd_market_locale';

function readSavedLocale(): Locale {
  if (typeof window === 'undefined') {
    return BRAND_CONFIG.defaultLocale;
  }
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved ? normalizeLocale(saved) : BRAND_CONFIG.defaultLocale;
  } catch {
    return BRAND_CONFIG.defaultLocale;
  }
}

function syncDocumentLang(locale: Locale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

const initialLocale = readSavedLocale();
syncDocumentLang(initialLocale);

void i18n.use(initReactI18next).init({
  resources: {
    hy: { translation: hy },
    ru: { translation: ru },
    en: { translation: en },
  },
  lng: initialLocale,
  fallbackLng: BRAND_CONFIG.defaultLocale,
  supportedLngs: [...BRAND_CONFIG.supportedLocales],
  interpolation: {
    escapeValue: false,
  },
});

export function setAppLocale(locale: Locale): void {
  const next = normalizeLocale(locale);
  void i18n.changeLanguage(next);
  syncDocumentLang(next);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private browsing modes
    }
  }
}

export default i18n;
