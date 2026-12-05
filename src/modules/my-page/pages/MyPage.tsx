import { useEffect, useState } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { getSupabaseClient } from '@/lib/supabase';

type OwnedStore = {
  id: string;
  slug: string;
  name_hy: string;
  name_ru: string | null;
  name_en: string | null;
};

export function MyPage() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();

  const [stores, setStores] = useState<OwnedStore[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadStores() {
      if (!supabase || !user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('stores')
        .select('id, slug, name_hy, name_ru, name_en')
        .eq('owner_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error('MY PAGE STORES ERROR:', error);
        setError('Չհաջողվեց բեռնել խանութները։');
      } else {
        const ownedStores = (data ?? []) as OwnedStore[];
        setStores(ownedStores);

        const firstStore = ownedStores[0];

if (firstStore) {
  setSelectedStoreId(firstStore.id);
}
      }

      setLoading(false);
    }

    void loadStores();

    return () => {
      isMounted = false;
    };
  }, [supabase, user]);

  const selectedStore = stores.find(
    (store) => store.id === selectedStoreId,
  );

  if (loading) {
    return <p className="py-8 text-center">Խանութները բեռնվում են...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (stores.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold">Իմ էջը</h1>
        <p className="mt-3 text-sm text-slate-600">
          Քեզ դեռ ոչ մի խանութ կցված չէ։
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Իմ էջը</h1>

      <div className="max-w-md space-y-2">
        <label
          htmlFor="my-store-select"
          className="text-sm font-medium text-slate-700"
        >
          Ընտրիր խանութը
        </label>

        <select
          id="my-store-select"
          value={selectedStoreId}
          onChange={(event) => setSelectedStoreId(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
        >
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name_hy}
            </option>
          ))}
        </select>
      </div>

      {selectedStore && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-semibold text-slate-900">
            {selectedStore.name_hy}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Այստեղ կցուցադրվի ընտրված խանութի հանրային էջը։
          </p>
        </div>
      )}
    </div>
  );
}