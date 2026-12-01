import { useTranslation } from 'react-i18next';
import type { StoreVisibilityState } from '@/types/domain';

interface VisibilityBadgeProps {
  state: StoreVisibilityState;
}

const BADGE_CLASSES: Record<StoreVisibilityState, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  grace_period: 'bg-amber-50 text-amber-700 border-amber-200',
  restricted_name_only: 'bg-rose-50 text-rose-700 border-rose-200',
  hidden: 'bg-slate-100 text-slate-600 border-slate-300',
};

export function VisibilityBadge({ state }: VisibilityBadgeProps) {
  const { t } = useTranslation();

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[state]}`}
    >
      {t(`subscription.badges.${state}`)}
    </span>
  );
}
