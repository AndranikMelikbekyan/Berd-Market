import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabase';
import type { UserRole } from '@/types/domain';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  role: UserRole | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<string | null>;
}

function isUserRole(value: unknown): value is UserRole {
  return (
    value === 'customer' ||
    value === 'store_owner' ||
    value === 'platform_admin'
  );
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  role: null,
  isLoading: false,
  signIn: async () => 'Authentication is not initialized',
  signOut: async () => 'Authentication is not initialized',
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(
    () => getSupabaseClient() !== null,
  );
  const [role, setRole] = useState<UserRole | null>(null);
  const [roleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setSessionLoading(false);
      return;
    }

    let isMounted = true;

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) return;

      setSession(error ? null : data.session);
      setSessionLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    const userId = session?.user.id;

    if (!supabase || !userId) {
      setRole(null);
      setRoleLoading(false);
      return;
    }

    let isCurrent = true;

    setRole(null);
    setRoleLoading(true);

    void supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!isCurrent) return;

        setRole(!error && isUserRole(data?.role) ? data.role : null);
        setRoleLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [session?.user.id]);

  async function signIn(
    email: string,
    password: string,
  ): Promise<string | null> {
    const supabase = getSupabaseClient();

    if (!supabase) return 'Supabase is not configured';

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return error?.message ?? null;
  }

  async function signOut(): Promise<string | null> {
    const supabase = getSupabaseClient();

    if (!supabase) return 'Supabase is not configured';

    const { error } = await supabase.auth.signOut();

    return error?.message ?? null;
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        role,
        isLoading: sessionLoading || roleLoading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}