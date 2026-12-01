import type { CategoryDefinition, CategoryLayoutKey } from '@/types/domain';

export const CATEGORY_DEFINITIONS: readonly CategoryDefinition[] = [
  {
    id: 'cat-restaurants',
    slug: 'restaurants',
    layoutKey: 'restaurants',
    sortOrder: 1,
    icon: 'UtensilsCrossed',
    accentClass: 'bg-amber-50 text-amber-700 border-amber-200',
    i18nKey: 'categories.items.restaurants',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: true,
      hasAvailabilityHours: true,
      hasSpecifications: false,
    },
  },
  {
    id: 'cat-groceries',
    slug: 'groceries',
    layoutKey: 'groceries',
    sortOrder: 2,
    icon: 'ShoppingBasket',
    accentClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    i18nKey: 'categories.items.groceries',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: true,
      hasAvailabilityHours: true,
      hasSpecifications: false,
    },
  },
  {
    id: 'cat-flower-shops',
    slug: 'flower-shops',
    layoutKey: 'flower_shops',
    sortOrder: 3,
    icon: 'Flower2',
    accentClass: 'bg-rose-50 text-rose-700 border-rose-200',
    i18nKey: 'categories.items.flower_shops',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: false,
      hasAvailabilityHours: true,
      hasSpecifications: true,
    },
  },
  {
    id: 'cat-optics',
    slug: 'optics',
    layoutKey: 'optics',
    sortOrder: 4,
    icon: 'Glasses',
    accentClass: 'bg-sky-50 text-sky-700 border-sky-200',
    i18nKey: 'categories.items.optics',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: false,
      hasAvailabilityHours: true,
      hasSpecifications: true,
    },
  },
  {
    id: 'cat-pharmacies',
    slug: 'pharmacies',
    layoutKey: 'pharmacies',
    sortOrder: 5,
    icon: 'Pill',
    accentClass: 'bg-teal-50 text-teal-700 border-teal-200',
    i18nKey: 'categories.items.pharmacies',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: true,
      hasAvailabilityHours: true,
      hasSpecifications: true,
    },
  },
  {
    id: 'cat-auto-service',
    slug: 'auto-service',
    layoutKey: 'auto_service',
    sortOrder: 6,
    icon: 'Wrench',
    accentClass: 'bg-slate-100 text-slate-700 border-slate-300',
    i18nKey: 'categories.items.auto_service',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: true,
      hasAvailabilityHours: true,
      hasSpecifications: true,
    },
  },
  {
    id: 'cat-clothing',
    slug: 'clothing',
    layoutKey: 'clothing',
    sortOrder: 7,
    icon: 'Shirt',
    accentClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    i18nKey: 'categories.items.clothing',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: false,
      hasAvailabilityHours: true,
      hasSpecifications: true,
    },
  },
  {
    id: 'cat-medical-centers',
    slug: 'medical-centers',
    layoutKey: 'medical_centers',
    sortOrder: 8,
    icon: 'Stethoscope',
    accentClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    i18nKey: 'categories.items.medical_centers',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: true,
      hasAvailabilityHours: true,
      hasSpecifications: true,
    },
  },
  {
    id: 'cat-other-services',
    slug: 'other-services',
    layoutKey: 'other_services',
    sortOrder: 9,
    icon: 'Briefcase',
    accentClass: 'bg-violet-50 text-violet-700 border-violet-200',
    i18nKey: 'categories.items.other_services',
    layoutMeta: {
      hasPrice: true,
      hasUnitOrDuration: true,
      hasAvailabilityHours: true,
      hasSpecifications: false,
    },
  },
];

export function getCategoryByLayout(
  layoutKey: CategoryLayoutKey,
): CategoryDefinition | undefined {
  return CATEGORY_DEFINITIONS.find((cat) => cat.layoutKey === layoutKey);
}

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORY_DEFINITIONS.find((cat) => cat.slug === slug);
}
