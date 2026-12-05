import { useEffect, useState, type FormEvent } from 'react';import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn } from 'lucide-react';
import { useAuth } from '@/modules/auth/AuthContext';

export function LoginPage() {
  const { t } = useTranslation();
const { signIn, user, role, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
  if (isLoading || !user || !role) return;

  if (role === 'platform_admin') {
    navigate('/platform-admin', { replace: true });
  } else if (role === 'store_owner') {
    navigate('/store-admin', { replace: true });
  } else {
    navigate('/', { replace: true });
  }
}, [isLoading, user, role, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await signIn(email.trim(), password);

    setIsSubmitting(false);

    if (result) {
      setError(result);
      return;
    }

navigate('/login', { replace: true });
  }

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
            <LogIn size={24} />
          </div>
          <h1 className="text-2xl font-bold">{t('auth.loginTitle')}</h1>
          <p className="mt-2 text-sm text-gray-500">
            {t('auth.loginSubtitle')}
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            {t('auth.email')}
          </label>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            {t('auth.password')}
          </label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white disabled:opacity-50"
        >
          {isSubmitting ? t('auth.loading') : t('auth.loginButton')}
        </button>
      </form>
    </div>
  );
}