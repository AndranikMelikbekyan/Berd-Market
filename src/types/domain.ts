export type Locale = 'hy' | 'ru' | 'en';

export type UserRole = 'customer' | 'store_owner' | 'platform_admin';

export type LocalizedText = Record<Locale, string>;

export type CategoryLayoutKey =
  | 'restaurants'
  | 'groceries'
  | 'flower_shops'
  | 'optics'
  | 'pharmacies'
  | 'auto_service'
  | 'clothing'
  | 'medical_centers'
  | 'other_services';

export type ContactChannel = 'phone' | 'whatsapp';

/**
 * Subscription visibility states in Asia/Yerevan timezone:
 * - active: paid for current month, or within initial onboarding month (free remainder)
 * - grace_period: days 1–15 of unpaid billing month (store & products remain visible)
 * - restricted_name_only: day 16–end of unpaid billing month (only store name visible; page & products locked incl. RLS)
 * - hidden: from 1st of the following month if still unpaid (completely hidden from public without deletion)
 */
export type StoreVisibilityState =
  | 'active'
  | 'grace_period'
  | 'restricted_name_only'
  | 'hidden';

export interface City {
  id: string;
  slug: string;
  name: LocalizedText;
  region: LocalizedText;
  timezone: string;
  isActive: boolean;
  isDefault: boolean;
}

export interface CategoryDefinition {
  id: string;
  slug: string;
  layoutKey: CategoryLayoutKey;
  sortOrder: number;
  icon: string;
  accentClass: string;
  i18nKey: string;
  layoutMeta: {
    hasPrice: boolean;
    hasUnitOrDuration: boolean;
    hasAvailabilityHours: boolean;
    hasSpecifications: boolean;
  };
}

export interface StoreContact {
  phone: string;
  whatsapp?: string;
}

export interface StoreSummary {
  id: string;
  slug: string;
  citySlug: string;
  categoryLayout: CategoryLayoutKey;
  name: LocalizedText;
  shortDescription?: LocalizedText;
  address?: LocalizedText;
  workingHours?: string;
  contact: StoreContact;
  visibilityState: StoreVisibilityState;
  joinedAtIso: string;
  paidThroughMonth: string | null; // YYYY-MM in Asia/Yerevan
}

export interface CatalogItem {
  id: string;
  storeId: string;
  title: LocalizedText;
  description?: LocalizedText;
  priceAmd?: number;
  unitLabel?: LocalizedText;
  inStock: boolean;
  attributes?: Record<string, string>;
}

export interface SubscriptionPaymentRecord {
  id: string;
  storeId: string;
  billingMonth: string; // YYYY-MM
  amountAmd: number;
  currency: 'AMD';
  status: 'pending' | 'confirmed' | 'voided';
  confirmedAtIso: string | null;
  confirmedByAdminId: string | null;
  note?: string;
}
