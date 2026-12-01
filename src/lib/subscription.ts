import { BRAND_CONFIG } from '@/config/brand';
import type { StoreVisibilityState } from '@/types/domain';

export interface YerevanDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  yearMonth: string; // YYYY-MM
}

export function getYerevanDateParts(date: Date = new Date()): YerevanDateParts {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: BRAND_CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(date);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '1970');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '1');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '1');

  return {
    year,
    month,
    day,
    yearMonth: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`,
  };
}

export function addMonthsToYearMonth(yearMonth: string, deltaMonths: number): string {
  const [yearStr = '1970', monthStr = '1'] = yearMonth.split('-');
  const totalMonths = Number(yearStr) * 12 + (Number(monthStr) - 1) + deltaMonths;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12) + 1;
  return `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}`;
}

export function getFirstBillableMonth(joinedAtIso: string): string {
  const joinParts = getYerevanDateParts(new Date(joinedAtIso));
  return addMonthsToYearMonth(joinParts.yearMonth, 1);
}

/**
 * Deterministic subscription visibility resolver in Asia/Yerevan timezone.
 * Note: Authoritative enforcement is also applied in PostgreSQL RLS & Edge Functions.
 */
export function resolveStoreVisibility(
  joinedAtIso: string,
  paidThroughMonth: string | null,
  referenceDate: Date = new Date(),
): StoreVisibilityState {
  const now = getYerevanDateParts(referenceDate);
  const joinParts = getYerevanDateParts(new Date(joinedAtIso));

  // Onboarding month remainder is free
  if (now.yearMonth <= joinParts.yearMonth) {
    return 'active';
  }

  // Paid through current month (or ahead)
  if (paidThroughMonth !== null && paidThroughMonth >= now.yearMonth) {
    return 'active';
  }

  const firstBillableMonth = addMonthsToYearMonth(joinParts.yearMonth, 1);
  const firstUnpaidMonth =
    paidThroughMonth === null
      ? firstBillableMonth
      : addMonthsToYearMonth(paidThroughMonth, 1) > firstBillableMonth
        ? addMonthsToYearMonth(paidThroughMonth, 1)
        : firstBillableMonth;

  // Still unpaid past the end of the unpaid month (1st of following month or later)
  if (now.yearMonth > firstUnpaidMonth) {
    return 'hidden';
  }

  // Within the first unpaid month: 1–15 grace, 16+ name-only restricted
  if (now.day <= BRAND_CONFIG.subscription.gracePeriodDays.endDay) {
    return 'grace_period';
  }

  return 'restricted_name_only';
}

export function canViewStoreProducts(state: StoreVisibilityState): boolean {
  return state === 'active' || state === 'grace_period';
}

export function isStoreListedPublicly(state: StoreVisibilityState): boolean {
  return state !== 'hidden';
}
