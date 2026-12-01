import { CheckCircle2, Globe2, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { INITIAL_CITIES } from '@/config/cities';
import { normalizeLocale, pickLocalizedText } from '@/lib/locale';

export function PlatformAdminPage() {
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h1 className="text-2xl font-bold text-slate-900">
          {t('modules.platformAdmin.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {t('modules.platformAdmin.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <Globe2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-slate-900">
            {t('modules.platformAdmin.sections.cities')}
          </h2>
          <ul className="mt-2 space-y-1 text-xs text-slate-600">
            {INITIAL_CITIES.map((city) => (
              <li key={city.id}>
                • {pickLocalizedText(city.name, locale)} ({city.timezone})
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-slate-900">
            {t('modules.platformAdmin.sections.payments')}
          </h2>
          <p className="mt-2 text-xs text-slate-500">
            {t('subscription.rules.restore')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <ShieldAlert className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-slate-900">
            {t('modules.platformAdmin.sections.rls')}
          </h2>
          <p className="mt-2 text-xs text-slate-500">
            {t('subscription.rules.restricted')}
          </p>
        </div>
      </div>
    </div>
  );
}
