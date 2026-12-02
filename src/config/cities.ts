import { BRAND_CONFIG } from '@/config/brand';
import type { City } from '@/types/domain';

/**
 * Multi-city registry seed.
 * In production, cities are stored in the `cities` PostgreSQL table
 * and hydrated from Supabase, using this list as the typed fallback.
 */
export const INITIAL_CITIES: readonly City[] = [
  {
    // id: 'city-berd',
    id: '003cf241-aa86-4a0b-9d23-99c2ffead10f',
    slug: 'berd',
    name: {
      hy: 'Բերդ',
      ru: 'Берд',
      en: 'Berd',
    },
    region: {
      hy: 'Տավուշի մարզ',
      ru: 'Тавушская область',
      en: 'Tavush Province',
    },
    timezone: BRAND_CONFIG.timezone,
    isActive: true,
    isDefault: true,
  },
];

export function getDefaultCity(cities: readonly City[] = INITIAL_CITIES): City {
  const byConfig = cities.find((c) => c.slug === BRAND_CONFIG.defaultCitySlug && c.isActive);
  if (byConfig) return byConfig;

  const byDefaultFlag = cities.find((c) => c.isDefault && c.isActive);
  if (byDefaultFlag) return byDefaultFlag;

  const firstActive = cities.find((c) => c.isActive);
  if (firstActive) return firstActive;

  // INITIAL_CITIES always contains Berd
  return INITIAL_CITIES[0]!;
}
