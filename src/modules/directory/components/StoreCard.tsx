import { Clock, Lock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getCategoryByLayout } from '@/config/categories';
import { normalizeLocale, pickLocalizedText } from '@/lib/locale';
import { canViewStoreProducts } from '@/lib/subscription';
import { ContactActions } from '@/shared/components/ContactActions';
import { VisibilityBadge } from '@/shared/components/VisibilityBadge';
import type { StoreSummary } from '@/types/domain';

interface StoreCardProps {
  store: StoreSummary;
}

export function StoreCard({ store }: StoreCardProps) {
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);
  const storeName = pickLocalizedText(store.name, locale);
  const category = getCategoryByLayout(store.categoryLayout);
  const isAccessible = canViewStoreProducts(store.visibilityState);

  // Day 16+ unpaid: only store name is shown; products & store page are locked
  if (!isAccessible) {
    return (
      <article className="flex flex-col justify-between rounded-xl border border-rose-200 bg-white p-4 shadow-2xs">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">{storeName}</h3>
            <VisibilityBadge state={store.visibilityState} />
          </div>
          {category ? (
            <div className="text-xs font-medium text-slate-500">
              {t(`${category.i18nKey}.name`)}
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('modules.directory.lockedStore')}</span>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/stores/${store.slug}`}
            className="text-base font-semibold text-slate-900 hover:text-emerald-700"
          >
            {storeName}
          </Link>
          <VisibilityBadge state={store.visibilityState} />
        </div>

        {category ? (
          <div className="text-xs font-medium text-emerald-700">
            {t(`${category.i18nKey}.name`)}
          </div>
        ) : null}

        {store.shortDescription ? (
          <p className="text-sm text-slate-600">
            {pickLocalizedText(store.shortDescription, locale)}
          </p>
        ) : null}

        <div className="space-y-1 text-xs text-slate-500">
          {store.address ? (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{pickLocalizedText(store.address, locale)}</span>
            </div>
          ) : null}
          {store.workingHours ? (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{store.workingHours}</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <ContactActions contact={store.contact} storeName={storeName} compact />
        <Link
          to={`/stores/${store.slug}`}
          className="text-xs font-semibold text-slate-700 hover:text-emerald-700"
        >
          {t('modules.directory.viewStore')} →
        </Link>
      </div>
    </article>
  );
}
