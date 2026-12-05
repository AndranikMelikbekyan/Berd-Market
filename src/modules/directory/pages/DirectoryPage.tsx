// import { useMemo, useState } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { normalizeLocale, pickLocalizedText } from '@/lib/locale';
// import { isStoreListedPublicly } from '@/lib/subscription';
import {
  isStoreListedPublicly,
  resolveStoreVisibility,
} from '@/lib/subscription';
import { CategoryGrid } from '@/modules/directory/components/CategoryGrid';
import { StoreCard } from '@/modules/directory/components/StoreCard';
import { PHASE1_SAMPLE_STORES } from '@/modules/directory/data/sampleStores';

// import type { CategoryLayoutKey, City } from '@/types/domain';
import type { CategoryLayoutKey, City, StoreSummary } from '@/types/domain';
import { getSupabaseClient } from '@/lib/supabase';

interface DirectoryPageProps {
  currentCity: City;
}

export function DirectoryPage({ currentCity }: DirectoryPageProps) {
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);
  const [selectedLayout, setSelectedLayout] = useState<CategoryLayoutKey | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const supabase = getSupabaseClient();
  const [stores, setStores] = useState<StoreSummary[]>([]);
  useEffect(() => {
  let isMounted = true;

  async function loadStores() {
    if (!supabase) return;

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
      .eq('city_id', currentCity.id)
.eq('is_active', true)
.order('created_at', { ascending: false });

    if (error) {
      console.error('DIRECTORY STORES ERROR:', error);
      return;
    }

    const mappedStores: StoreSummary[] = (data ?? []).map((row: any) => {
      const page = Array.isArray(row.store_pages)
        ? row.store_pages[0]
        : row.store_pages;

      return {
        id: row.id,
        slug: row.slug,
        citySlug: currentCity.slug,
        categoryLayout: row.categories.layout_key as CategoryLayoutKey,
        name: {
          hy: row.name_hy,
          ru: row.name_ru,
          en: row.name_en,
        },
        shortDescription: page ? {
          hy: page.description_hy ?? '',
          ru: page.description_ru ?? '',
          en: page.description_en ?? '',
        } : undefined,
        address: page ? {
          hy: page.address_hy ?? '',
          ru: page.address_ru ?? '',
          en: page.address_en ?? '',
        } : undefined,
        workingHours: page?.working_hours ?? undefined,
        contact: {
          phone: page?.phone ?? '',
          whatsapp: page?.whatsapp ?? undefined,
        },
        visibilityState: resolveStoreVisibility(
          row.joined_at,
          row.paid_through_month,
        ),
        joinedAtIso: row.joined_at,
        paidThroughMonth: row.paid_through_month,
      };
    });

console.log('CURRENT CITY ID:', currentCity.id);
console.log('LOADED STORES:', mappedStores);
console.log(
  'VISIBLE STATUS:',
  mappedStores.map((store) => ({
    name: store.name.hy,
    city: store.citySlug,
    visibility: store.visibilityState,
    listed: isStoreListedPublicly(store.visibilityState),
  })),
);

    if (isMounted) {
      setStores(mappedStores);
    }
  }

  void loadStores();

  return () => {
    isMounted = false;
  };
}, [currentCity.id, currentCity.slug, supabase]);

  const visibleStores = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    // return stores.filter((store) => {
    return [...PHASE1_SAMPLE_STORES, ...stores].filter((store) => {
      if (store.citySlug !== currentCity.slug) return false;
      if (!isStoreListedPublicly(store.visibilityState)) return false;
      if (selectedLayout !== 'all' && store.categoryLayout !== selectedLayout) {
        return false;
      }
      if (!query) return true;

      const localizedName = pickLocalizedText(store.name, locale).toLowerCase();
      const localizedDesc = pickLocalizedText(store.shortDescription, locale).toLowerCase();
      return localizedName.includes(query) || localizedDesc.includes(query);
    });
  }, [currentCity.slug, locale, searchQuery, selectedLayout, stores]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {t('modules.directory.title', {
                city: pickLocalizedText(currentCity.name, locale),
              })}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {t('modules.directory.subtitle')}
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t('common.searchPlaceholder')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      <CategoryGrid
        selectedLayout={selectedLayout}
        onSelectLayout={setSelectedLayout}
      />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {t('modules.directory.storesCount', { count: visibleStores.length })}
          </h2>
        </div>

        {visibleStores.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            {t('modules.directory.empty')}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleStores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
