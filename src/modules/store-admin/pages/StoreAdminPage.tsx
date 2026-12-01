import { CalendarClock, CreditCard, Package, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BRAND_CONFIG } from '@/config/brand';
import { PHASE1_SAMPLE_PAYMENTS } from '@/modules/directory/data/sampleStores';

export function StoreAdminPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h1 className="text-2xl font-bold text-slate-900">
          {t('modules.storeAdmin.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {t('modules.storeAdmin.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <Store className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-slate-900">
            {t('modules.storeAdmin.sections.profile')}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <Package className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-slate-900">
            {t('modules.storeAdmin.sections.catalog')}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <CreditCard className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-slate-900">
            {t('modules.storeAdmin.sections.billing')}
          </h2>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900">
              {t('subscription.planTitle')} —{' '}
              {t('subscription.monthlyFee', {
                amount: BRAND_CONFIG.subscription.monthlyFeeAmd.toLocaleString(),
              })}
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {t('subscription.timezoneLabel', { timezone: BRAND_CONFIG.timezone })}
          </span>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-slate-600">
          <li>• {t('subscription.rules.onboarding')}</li>
          <li>• {t('subscription.rules.grace')}</li>
          <li>• {t('subscription.rules.restricted')}</li>
          <li>• {t('subscription.rules.hidden')}</li>
          <li>• {t('subscription.rules.restore')}</li>
        </ul>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {t('subscription.paymentHistory')}
          </h3>
          <div className="mt-2 space-y-2">
            {PHASE1_SAMPLE_PAYMENTS.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-800">
                  {payment.billingMonth}
                </span>
                <span className="font-semibold text-emerald-700">
                  {payment.amountAmd.toLocaleString()} {t('common.currencyAmd')}
                </span>
                <span className="uppercase text-slate-500">{payment.status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
