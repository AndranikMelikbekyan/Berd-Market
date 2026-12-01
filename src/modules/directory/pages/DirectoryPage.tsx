import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { normalizeLocale, pickLocalizedText } from '@/lib/locale';
import { isStoreListedPublicly } from '@/lib/subscription';
import { CategoryGrid } from '@/modules/directory/components/CategoryGrid';
import { StoreCard } from '@/modules/directory/components/StoreCard';
import { PHASE1_SAMPLE_STORES } from '@/modules/directory/data/sampleStores';
import type { CategoryLayoutKey, City } from '@/types/domain';

interface DirectoryPageProps {
  currentCity: City;
}

export function DirectoryPage({ currentCity }: DirectoryPageProps) {
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);
  const [selectedLayout, setSelectedLayout] = useState<CategoryLayoutKey | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const visibleStores = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return PHASE1_SAMPLE_STORES.filter((store) => {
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
  }, [currentCity.slug, locale, searchQuery, selectedLayout]);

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
