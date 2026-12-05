import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/modules/auth/AuthContext';

export function RequireAnalyticsAccess({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (role !== 'store_owner' && role !== 'platform_admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}