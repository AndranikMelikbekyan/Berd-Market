import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BRAND_CONFIG, LOCALE_LABELS } from '@/config/brand';
import { setAppLocale } from '@/i18n';
import { normalizeLocale } from '@/lib/locale';
import type { Locale } from '@/types/domain';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const currentLocale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);

  return (
    <div className="flex items-center gap-1.5" aria-label={t('common.language')}>
      <Globe className="h-4 w-4 text-slate-500" aria-hidden="true" />
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
        {BRAND_CONFIG.supportedLocales.map((locale: Locale) => {
          const isActive = locale === currentLocale;
          const label = LOCALE_LABELS[locale];
          return (
            <button
              key={locale}
              type="button"
              onClick={() => setAppLocale(locale)}
              title={label.nativeName}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {label.code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
