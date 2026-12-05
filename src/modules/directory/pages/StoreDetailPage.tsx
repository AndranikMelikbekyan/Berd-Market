import { ArrowLeft, Clock, Lock, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getCategoryByLayout } from '@/config/categories';
import { normalizeLocale, pickLocalizedText } from '@/lib/locale';
// import { canViewStoreProducts, isStoreListedPublicly } from '@/lib/subscription';
import {
  canViewStoreProducts,
  isStoreListedPublicly,
  resolveStoreVisibility,
} from '@/lib/subscription';
import {
  PHASE1_SAMPLE_ITEMS,
  PHASE1_SAMPLE_STORES,
} from '@/modules/directory/data/sampleStores';
import { ContactActions } from '@/shared/components/ContactActions';
import { VisibilityBadge } from '@/shared/components/VisibilityBadge';

import { useEffect, useState } from 'react';
import type { CategoryLayoutKey, StoreSummary } from '@/types/domain';
import { getSupabaseClient } from '@/lib/supabase';
type StoreCategory = {
  id: string;
  name_hy: string;
  name_ru: string | null;
  name_en: string | null;
  sort_order: number;
};

type CatalogItem = {
  id: string;
  category_id: string | null;
  title_hy: string;
  title_ru: string | null;
  title_en: string | null;
  description_hy: string | null;
  description_ru: string | null;
  description_en: string | null;
  price_amd: number;
  unit_hy: string | null;
  unit_ru: string | null;
  unit_en: string | null;
  image_url: string | null;
  in_stock: boolean;
  sort_order: number;
};

export function StoreDetailPage() {
const { slug } = useParams<{ slug: string }>();
const { i18n, t } = useTranslation();
const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);

const [realStore, setRealStore] = useState<StoreSummary | null>(null);
const [loading, setLoading] = useState(true);
const [storeCategories, setStoreCategories] = useState<StoreCategory[]>([]);
const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
const [catalogLoading, setCatalogLoading] = useState(false);

const supabase = getSupabaseClient();

useEffect(() => {
  let isMounted = true;

  async function loadStore() {
    if (!supabase || !slug) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('stores')
      .select(`
        id,
        slug,
        name_hy,
        name_ru,
        name_en,
        joined_at,
        paid_through_month,
        categories!inner(layout_key),
        store_pages(
          phone,
          whatsapp,
          address_hy,
          address_ru,
          address_en,
          working_hours,
          description_hy,
          description_ru,
          description_en
        )
      `)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.error('STORE DETAIL ERROR:', error);
      setLoading(false);
      return;
    }

    if (!data) {
      setRealStore(null);
      setLoading(false);
      return;
    }

    const page = Array.isArray(data.store_pages)
      ? data.store_pages[0]
      : data.store_pages;

    const mappedStore: StoreSummary = {
      id: data.id,
      slug: data.slug,
      citySlug: 'berd',

categoryLayout: data.categories[0]?.layout_key as CategoryLayoutKey,
        name: {
        hy: data.name_hy,
        ru: data.name_ru,
        en: data.name_en,
      },
      shortDescription: page
        ? {
            hy: page.description_hy ?? '',
            ru: page.description_ru ?? '',
            en: page.description_en ?? '',
          }
        : undefined,
      address: page
        ? {
            hy: page.address_hy ?? '',
            ru: page.address_ru ?? '',
            en: page.address_en ?? '',
          }
        : undefined,
      workingHours: page?.working_hours ?? undefined,
      contact: {
        phone: page?.phone ?? '',
        whatsapp: page?.whatsapp ?? undefined,
      },
      visibilityState: resolveStoreVisibility(
        data.joined_at,
        data.paid_through_month,
      ),
      joinedAtIso: data.joined_at,
      paidThroughMonth: data.paid_through_month,
    };

    if (isMounted) {
      setRealStore(mappedStore);
      setLoading(false);
    }
  }

  void loadStore();

  return () => {
    isMounted = false;
  };
}, [slug, supabase]);

useEffect(() => {
  let isMounted = true;

  async function loadCatalog() {
    if (
      !supabase ||
      !realStore ||
      !canViewStoreProducts(realStore.visibilityState)
    ) {
      setStoreCategories([]);
      setCatalogItems([]);
      return;
    }

    setCatalogLoading(true);

    const [categoriesResult, itemsResult] = await Promise.all([
      supabase
        .from('store_categories')
        .select('id, name_hy, name_ru, name_en, sort_order')
        .eq('store_id', realStore.id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),

      supabase
        .from('catalog_items')
        .select(`
          id,
          category_id,
          title_hy,
          title_ru,
          title_en,
          description_hy,
          description_ru,
          description_en,
          price_amd,
          unit_hy,
          unit_ru,
          unit_en,
          image_url,
          in_stock,
          sort_order
        `)
        .eq('store_id', realStore.id)
        .order('sort_order', { ascending: true }),
    ]);

    if (!isMounted) return;

    if (categoriesResult.error) {
      console.error('STORE CATEGORIES ERROR:', categoriesResult.error);
    } else {
      setStoreCategories((categoriesResult.data ?? []) as StoreCategory[]);
    }

    if (itemsResult.error) {
      console.error('STORE CATALOG ITEMS ERROR:', itemsResult.error);
    } else {
      setCatalogItems((itemsResult.data ?? []) as CatalogItem[]);
    }

    setCatalogLoading(false);
  }

  void loadCatalog();

  return () => {
    isMounted = false;
  };
}, [realStore, supabase]);

const sampleStore = PHASE1_SAMPLE_STORES.find((entry) => entry.slug === slug);
const store = sampleStore ?? realStore;
if (loading && !sampleStore) {
  return (
    <div className="py-10 text-center text-sm text-slate-500">
      {t('common.loading')}
    </div>
  );
}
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
 const items =
  isAccessible && sampleStore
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
  <section className="space-y-6">
    {sampleStore ? (
      items.length > 0 ? (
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
      ) : (
        <p className="text-sm text-slate-500">Ապրանքներ դեռ չկան։</p>
      )
    ) : catalogLoading ? (
      <p className="text-sm text-slate-500">Ապրանքները բեռնվում են...</p>
    ) : (
      <>
        {storeCategories.map((category) => {
          const categoryItems = catalogItems.filter(
            (item) => item.category_id === category.id,
          );

          return (
            <div key={category.id} className="space-y-3">
              <h2 className="border-b border-slate-200 pb-2 text-lg font-semibold text-slate-900">
                {pickLocalizedText(
                  {
                    hy: category.name_hy,
                    ru: category.name_ru ?? category.name_hy,
                    en: category.name_en ?? category.name_hy,
                  },
                  locale,
                )}
              </h2>

              {categoryItems.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {categoryItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title_hy}
                          className="mb-3 h-40 w-full rounded-lg object-cover"
                        />
                      ) : null}

                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {pickLocalizedText(
                            {
                              hy: item.title_hy,
                              ru: item.title_ru ?? item.title_hy,
                              en: item.title_en ?? item.title_hy,
                            },
                            locale,
                          )}
                        </h3>

                        <span className="shrink-0 font-semibold text-emerald-700">
                          {item.price_amd.toLocaleString()} {t('common.currencyAmd')}
                        </span>
                      </div>

                      {item.description_hy ? (
                        <p className="mt-2 text-sm text-slate-500">
                          {pickLocalizedText(
                            {
                              hy: item.description_hy,
                              ru: item.description_ru ?? item.description_hy,
                              en: item.description_en ?? item.description_hy,
                            },
                            locale,
                          )}
                        </p>
                      ) : null}

                      {item.unit_hy ? (
                        <p className="mt-2 text-xs text-slate-400">
                          {pickLocalizedText(
                            {
                              hy: item.unit_hy,
                              ru: item.unit_ru ?? item.unit_hy,
                              en: item.unit_en ?? item.unit_hy,
                            },
                            locale,
                          )}
                        </p>
                      ) : null}

                      {!item.in_stock ? (
                        <p className="mt-2 text-xs font-medium text-rose-600">
                          Առկա չէ
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  Այս բաժնում ապրանքներ դեռ չկան։
                </p>
              )}
            </div>
          );
        })}

        {catalogItems.some((item) => !item.category_id) ? (
          <div className="space-y-3">
            <h2 className="border-b border-slate-200 pb-2 text-lg font-semibold text-slate-900">
              Առանց բաժնի
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {catalogItems
                .filter((item) => !item.category_id)
                .map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title_hy}
                        className="mb-3 h-40 w-full rounded-lg object-cover"
                      />
                    ) : null}

                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {item.title_hy}
                      </h3>
                      <span className="shrink-0 font-semibold text-emerald-700">
                        {item.price_amd.toLocaleString()} {t('common.currencyAmd')}
                      </span>
                    </div>

                    {item.description_hy ? (
                      <p className="mt-2 text-sm text-slate-500">
                        {item.description_hy}
                      </p>
                    ) : null}
                  </div>
                ))}
            </div>
          </div>
        ) : null}

        {catalogItems.length === 0 ? (
          <p className="text-sm text-slate-500">
            Այս խանութում ապրանքներ դեռ չկան։
          </p>
        ) : null}
      </>
    )}
  </section>
) : null}
    </div>
  );
}
