import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BRAND_CONFIG } from '@/config/brand';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/modules/auth/AuthContext';
import { CitySelector } from '@/shared/components/CitySelector';
import { LanguageSwitcher } from '@/shared/components/LanguageSwitcher';
import type { City } from '@/types/domain';

interface AppLayoutProps {
  cities: readonly City[];
  selectedCitySlug: string;
  onSelectCity: (slug: string) => void;
  children: ReactNode;
}

export function AppLayout({
  cities,
  selectedCitySlug,
  onSelectCity,
  children,
}: AppLayoutProps) {
  const { t } = useTranslation();
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'rounded-lg px-3 py-1.5 text-sm font-medium bg-slate-900 text-white'
      : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900';

  async function handleSignOut() {
    setLogoutError('');

    const error = await signOut();

    if (error) {
      setLogoutError(error);
      return;
    }

    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <NavLink to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                <Store className="h-5 w-5" aria-hidden="true" />
              </div>

              <div>
                <div className="text-base font-bold tracking-tight text-slate-900">
                  {BRAND_CONFIG.appName}
                </div>
                <div className="text-xs text-slate-500">
                  {t('brand.tagline')}
                </div>
              </div>
            </NavLink>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.directory')}
            </NavLink>

            {role === 'store_owner' && (
  <NavLink to="/my-page" className={navLinkClass}>
    Իմ էջը
  </NavLink>
)}

{(role === 'store_owner' || role === 'platform_admin') && (
  <NavLink to="/analytics" className={navLinkClass}>
    Վիճակագրություն
  </NavLink>
)}

            {(role === 'store_owner' || role === 'platform_admin') && (
              <NavLink to="/store-admin" className={navLinkClass}>
                {t('nav.storeAdmin')}
              </NavLink>
            )}

            {role === 'platform_admin' && (
              <NavLink to="/platform-admin" className={navLinkClass}>
                {t('nav.platformAdmin')}
              </NavLink>
            )}

            {!user && (
              <NavLink to="/login" className={navLinkClass}>
                {t('auth.loginButton')}
              </NavLink>
            )}

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                {t('auth.logout')}
              </button>
            )}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <CitySelector
              cities={cities}
              selectedCitySlug={selectedCitySlug}
              onSelectCity={onSelectCity}
            />
            <LanguageSwitcher />
          </div>
        </div>

        {logoutError && (
          <div className="mx-auto max-w-6xl px-4 pb-2 text-sm text-red-600">
            {logoutError}
          </div>
        )}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-slate-600">
            <span>{t('brand.noOnlinePayments')}</span>

            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className={
                  isSupabaseConfigured
                    ? 'h-3.5 w-3.5 text-emerald-600'
                    : 'h-3.5 w-3.5 text-amber-600'
                }
                aria-hidden="true"
              />

              {isSupabaseConfigured
                ? t('common.supabaseConnected')
                : t('common.supabaseDemoMode')}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4">
          <span className="font-semibold text-slate-700">
            {BRAND_CONFIG.appName}
          </span>

          <span>{t('footer.architectureNote')}</span>
        </div>
      </footer>
    </div>
  );
}