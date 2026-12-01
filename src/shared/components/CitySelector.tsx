import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pickLocalizedText } from '@/lib/locale';
import { normalizeLocale } from '@/lib/locale';
import type { City } from '@/types/domain';

interface CitySelectorProps {
  cities: readonly City[];
  selectedCitySlug: string;
  onSelectCity: (slug: string) => void;
}

export function CitySelector({
  cities,
  selectedCitySlug,
  onSelectCity,
}: CitySelectorProps) {
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);
  const activeCities = cities.filter((city) => city.isActive);

  return (
    <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-2xs">
      <MapPin className="h-4 w-4 text-emerald-600" aria-hidden="true" />
      <span className="sr-only">{t('common.city')}</span>
      <select
        value={selectedCitySlug}
        onChange={(event) => onSelectCity(event.target.value)}
        className="bg-transparent font-medium text-slate-900 focus:outline-none"
      >
        {activeCities.map((city) => (
          <option key={city.id} value={city.slug}>
            {pickLocalizedText(city.name, locale)}
          </option>
        ))}
      </select>
    </label>
  );
}
