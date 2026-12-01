import { ArrowLeft, Clock, Lock, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getCategoryByLayout } from '@/config/categories';
import { normalizeLocale, pickLocalizedText } from '@/lib/locale';
import { canViewStoreProducts, isStoreListedPublicly } from '@/lib/subscription';
import {
  PHASE1_SAMPLE_ITEMS,
  PHASE1_SAMPLE_STORES,
} from '@/modules/directory/data/sampleStores';
import { ContactActions } from '@/shared/components/ContactActions';
import { VisibilityBadge } from '@/shared/components/VisibilityBadge';

export function StoreDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);

  const store = PHASE1_SAMPLE_STORES.find((entry) => entry.slug === slug);

  if (!store || !isStoreListedPublicly(store.visibilityState)) {
    return (
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('common.backToDirectory')}
        </Link>
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          {t('modules.directory.empty')}
        </div>
      </div>
    );
  }

  const storeName = pickLocalizedText(store.name, locale);
  const category = getCategoryByLayout(store.categoryLayout);
  const isAccessible = canViewStoreProducts(store.visibilityState);
  const items = isAccessible
    ? PHASE1_SAMPLE_ITEMS.filter((item) => item.storeId === store.id)
    : [];

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('common.backToDirectory')}
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{storeName}</h1>
            {category ? (
              <div className="mt-1 text-sm font-medium text-emerald-700">
                {t(`${category.i18nKey}.name`)}
              </div>
            ) : null}
          </div>
          <VisibilityBadge state={store.visibilityState} />
        </div>

        {!isAccessible ? (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t('subscription.restrictedBanner')}</span>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {store.shortDescription ? (
              <p className="text-sm text-slate-600">
                {pickLocalizedText(store.shortDescription, locale)}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              {store.address ? (
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>{pickLocalizedText(store.address, locale)}</span>
                </div>
              ) : null}
              {store.workingHours ? (
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>{store.workingHours}</span>
                </div>
              ) : null}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">{t('common.contactOnlyNote')}</p>
              <ContactActions contact={store.contact} storeName={storeName} />
            </div>
          </div>
        )}
      </div>

      {isAccessible ? (
        <section className="space-y-3">
          {items.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-slate-900">
                      {pickLocalizedText(item.title, locale)}
                    </h2>
                    {item.priceAmd !== undefined ? (
                      <span className="shrink-0 font-semibold text-emerald-700">
                        {item.priceAmd.toLocaleString()} {t('common.currencyAmd')}
                      </span>
                    ) : null}
                  </div>
                  {item.description ? (
                    <p className="mt-1 text-xs text-slate-500">
                      {pickLocalizedText(item.description, locale)}
                    </p>
                  ) : null}
                  {item.unitLabel ? (
                    <div className="mt-2 text-xs text-slate-400">
                      {pickLocalizedText(item.unitLabel, locale)}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
