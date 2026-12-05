import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getDefaultCity, INITIAL_CITIES } from '@/config/cities';
import { AuthProvider } from '@/modules/auth/AuthContext';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { RequirePlatformAdmin } from '@/modules/auth/RequirePlatformAdmin';
import { DirectoryPage } from '@/modules/directory/pages/DirectoryPage';
import { StoreDetailPage } from '@/modules/directory/pages/StoreDetailPage';
import { PlatformAdminPage } from '@/modules/platform-admin/pages/PlatformAdminPage';
import { StoreAdminPage } from '@/modules/store-admin/pages/StoreAdminPage';
import { AppLayout } from '@/shared/layout/AppLayout';
import { RequireStoreOwner } from '@/modules/auth/RequireStoreOwner';
import { MyPage } from '@/modules/my-page/pages/MyPage';
import { RequireAnalyticsAccess } from '@/modules/auth/RequireAnalyticsAccess';
import { AnalyticsPage } from '@/modules/analytics/pages/AnalyticsPage';


export function App() {
  const [selectedCitySlug, setSelectedCitySlug] = useState<string>(
    () => getDefaultCity(INITIAL_CITIES).slug,
  );

  const currentCity =
    INITIAL_CITIES.find((city) => city.slug === selectedCitySlug) ??
    getDefaultCity(INITIAL_CITIES);

  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout
          cities={INITIAL_CITIES}
          selectedCitySlug={currentCity.slug}
          onSelectCity={setSelectedCitySlug}
        >
          <Routes>
            <Route path="/" element={<DirectoryPage currentCity={currentCity} />} />
            <Route path="/stores/:slug" element={<StoreDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/store-admin" element={<StoreAdminPage />} />
            <Route
  path="/my-page"
  element={
    <RequireStoreOwner>
      <MyPage />
    </RequireStoreOwner>
  }
/>
<Route
  path="/analytics"
  element={
    <RequireAnalyticsAccess>
      <AnalyticsPage />
    </RequireAnalyticsAccess>
  }
/>
            <Route
              path="/platform-admin"
              element={
                <RequirePlatformAdmin>
                  <PlatformAdminPage />
                </RequirePlatformAdmin>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;