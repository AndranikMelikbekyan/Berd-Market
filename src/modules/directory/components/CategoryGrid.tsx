import { useTranslation } from 'react-i18next';
import { CATEGORY_DEFINITIONS } from '@/config/categories';
import { CategoryIcon } from '@/shared/components/CategoryIcon';
import type { CategoryLayoutKey } from '@/types/domain';

interface CategoryGridProps {
  selectedLayout: CategoryLayoutKey | 'all';
  onSelectLayout: (layout: CategoryLayoutKey | 'all') => void;
}

export function CategoryGrid({ selectedLayout, onSelectLayout }: CategoryGridProps) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="categories-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="categories-heading" className="text-lg font-semibold text-slate-900">
            {t('categories.title')}
          </h2>
          <p className="text-sm text-slate-500">{t('categories.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={() => onSelectLayout('all')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            selectedLayout === 'all'
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {t('common.allCategories')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORY_DEFINITIONS.map((category) => {
          const isSelected = selectedLayout === category.layoutKey;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() =>
                onSelectLayout(isSelected ? 'all' : category.layoutKey)
              }
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-2xs'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${category.accentClass}`}
              >
                <CategoryIcon layoutKey={category.layoutKey} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-slate-900">
                  {t(`${category.i18nKey}.name`)}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                  {t(`${category.i18nKey}.description`)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
