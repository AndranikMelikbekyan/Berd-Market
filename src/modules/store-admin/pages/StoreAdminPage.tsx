import { CalendarClock, CreditCard, Package, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BRAND_CONFIG } from '@/config/brand';
import { PHASE1_SAMPLE_PAYMENTS } from '@/modules/directory/data/sampleStores';
import { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabase';


export function StoreAdminPage() {
  const { t } = useTranslation();

    type OwnedStore = {
    id: string;
    name_hy: string;
    name_ru: string | null;
    name_en: string | null;
  };

  const [stores, setStores] = useState<OwnedStore[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [storesLoading, setStoresLoading] = useState(true);
  const [storesError, setStoresError] = useState('');
    type StoreCategory = {
    id: string;
    store_id: string;
    name_hy: string;
    name_ru: string | null;
    name_en: string | null;
    sort_order: number;
  };
  type CatalogItem = {
  id: string;
  store_id: string;
  category_id: string | null;
  title_hy: string;
  description_hy: string | null;
  price_amd: number;
  image_url: string | null;
  in_stock: boolean;
  sort_order: number;
};

  const [storeCategories, setStoreCategories] = useState<StoreCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryError, setCategoryError] = useState('');
  const [products, setProducts] = useState<CatalogItem[]>([]);
const [productsLoading, setProductsLoading] = useState(false);
const [productsError, setProductsError] = useState('');

const [productName, setProductName] = useState('');
const [productDescription, setProductDescription] = useState('');
const [productPrice, setProductPrice] = useState('');
const [productCategoryId, setProductCategoryId] = useState('');
const [productSaving, setProductSaving] = useState(false);
const [productImage, setProductImage] = useState<File | null>(null);
const [editingProductId, setEditingProductId] = useState<string | null>(null);
const [editProductName, setEditProductName] = useState('');
const [editProductDescription, setEditProductDescription] = useState('');
const [editProductPrice, setEditProductPrice] = useState('');
const [editProductCategoryId, setEditProductCategoryId] = useState('');
const [editProductImage, setEditProductImage] = useState<File | null>(null);
const [productUpdating, setProductUpdating] = useState(false);

  const supabase = getSupabaseClient();
    useEffect(() => {
    let isMounted = true;

    async function loadOwnedStores() {
      if (!supabase) {
        setStoresError('Supabase կապը հասանելի չէ։');
        setStoresLoading(false);
        return;
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        if (isMounted) {
          setStoresError('Մուտք գործեք ձեր հաշիվ։');
          setStoresLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('stores')
        .select('id, name_hy, name_ru, name_en')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error('OWNED STORES ERROR:', error);
        setStoresError('Չհաջողվեց բեռնել խանութները։');
      } else {
        const rows = (data ?? []) as OwnedStore[];
        setStores(rows);
        setSelectedStoreId(rows[0]?.id ?? '');
      }

      setStoresLoading(false);
    }

    void loadOwnedStores();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

    
  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      if (!supabase || !selectedStoreId) {
        setStoreCategories([]);
        setCategoriesLoading(false);
        return;
      }

      setCategoriesLoading(true);
      setCategoryError('');

      const { data, error } = await supabase
        .from('store_categories')
        .select('id, store_id, name_hy, name_ru, name_en, sort_order')
        .eq('store_id', selectedStoreId)
        .order('sort_order', { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error('STORE CATEGORIES ERROR:', error);
        setCategoryError('Չհաջողվեց բեռնել բաժինները։');
      } else {
        setStoreCategories((data ?? []) as StoreCategory[]);
      }

      setCategoriesLoading(false);
    }

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, [supabase, selectedStoreId]);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      if (!supabase || !selectedStoreId) {
        setProducts([]);
        setProductsLoading(false);
        return;
      }

      setProductsLoading(true);
      setProductsError('');

      const { data, error } = await supabase
        .from('catalog_items')
        .select(
          'id, store_id, category_id, title_hy, description_hy, price_amd, image_url, in_stock, sort_order',
        )
        .eq('store_id', selectedStoreId)
        .order('sort_order', { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error('STORE PRODUCTS ERROR:', error);
        setProductsError('Չհաջողվեց բեռնել ապրանքները։');
      } else {
        setProducts((data ?? []) as CatalogItem[]);
      }

      setProductsLoading(false);
    }

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, [supabase, selectedStoreId]);


   
    // async function loadCategories() {
     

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

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-semibold text-slate-900">
          Իմ խանութները
        </h2>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-semibold text-slate-900">
          Խանութի բաժիններ
        </h2>

        <div className="mt-4 flex gap-2">
  <input
    type="text"
    value={categoryName}
    onChange={(event) => setCategoryName(event.target.value)}
    placeholder="Նոր բաժնի անվանումը"
    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
  />

  <button
    type="button"
    disabled={!categoryName.trim() || !selectedStoreId || categorySaving}
    onClick={async () => {
      if (!supabase || !selectedStoreId || !categoryName.trim()) return;

      setCategorySaving(true);
      setCategoryError('');

      const { data, error } = await supabase
        .from('store_categories')
        .insert({
          store_id: selectedStoreId,
          name_hy: categoryName.trim(),
          sort_order: storeCategories.length,
        })
        .select('id, store_id, name_hy, name_ru, name_en, sort_order')
        .single();

      if (error) {
        console.error('CREATE CATEGORY ERROR:', error);
        setCategoryError('Չհաջողվեց ավելացնել բաժինը։');
      } else if (data) {
        setStoreCategories((current) => [...current, data as StoreCategory]);
        setCategoryName('');
      }

      setCategorySaving(false);
    }}
    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
  >
    {categorySaving ? 'Ավելացվում է...' : '+ Ավելացնել'}
  </button>
</div>

        {categoriesLoading ? (
          <p className="mt-3 text-sm text-slate-500">Բեռնում...</p>
        ) : categoryError ? (
          <p className="mt-3 text-sm text-rose-600">{categoryError}</p>
        ) : storeCategories.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Այս խանութում դեռ բաժիններ չկան։
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {storeCategories.map((category) => (
              <div
  key={category.id}
  className="flex items-center gap-2 rounded-lg border border-slate-200 p-3"
>
  <span className="min-w-0 flex-1 text-sm font-medium">
    {category.name_hy}
  </span>

  <button
    type="button"
    onClick={async () => {
      const newName = window.prompt('Նոր անվանումը', category.name_hy);
      if (!newName?.trim() || !supabase) return;

      const { error } = await supabase
        .from('store_categories')
        .update({ name_hy: newName.trim() })
        .eq('id', category.id)
        .eq('store_id', selectedStoreId);

      if (error) {
        console.error('UPDATE CATEGORY ERROR:', error);
        setCategoryError('Չհաջողվեց վերանվանել բաժինը։');
        return;
      }

      setStoreCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? { ...item, name_hy: newName.trim() }
            : item,
        ),
      );
    }}
    className="rounded-lg border px-3 py-1.5 text-sm"
  >
    Փոխել
  </button>

  <button
    type="button"
    onClick={async () => {
      if (!supabase) return;
      if (!window.confirm(`Ջնջե՞լ «${category.name_hy}» բաժինը։`)) return;

      const { error } = await supabase
        .from('store_categories')
        .delete()
        .eq('id', category.id)
        .eq('store_id', selectedStoreId);

      if (error) {
        console.error('DELETE CATEGORY ERROR:', error);
        setCategoryError('Չհաջողվեց ջնջել բաժինը։');
        return;
      }

      setStoreCategories((current) =>
        current.filter((item) => item.id !== category.id),
      );
    }}
    className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm text-rose-600"
  >
    Ջնջել
  </button>
</div>
            ))}
          </div>
        )}
      </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-semibold text-slate-900">
          Ապրանքներ
        </h2>

        <div className="mt-4 grid gap-3">
          <input
            value={productName}
            onChange={(event) => setProductName(event.target.value)}
            placeholder="Ապրանքի անվանումը"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <textarea
            value={productDescription}
            onChange={(event) => setProductDescription(event.target.value)}
            placeholder="Նկարագրություն կամ բաղադրություն"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={3}
          />

          <input
            type="number"
            min="0"
            step="1"
            value={productPrice}
            onChange={(event) => setProductPrice(event.target.value)}
            placeholder="Գինը՝ դրամով"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
                    <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) =>
              setProductImage(event.target.files?.[0] ?? null)
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <select
            value={productCategoryId}
            onChange={(event) => setProductCategoryId(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Առանց բաժնի</option>
            {storeCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name_hy}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={
              !productName.trim() ||
              !productPrice ||
              Number(productPrice) < 0 ||
              !Number.isInteger(Number(productPrice)) ||
              !selectedStoreId ||
              productSaving
            }
            onClick={async () => {
              if (!supabase || !selectedStoreId) return;

              setProductSaving(true);
              setProductsError('');

                            let imageUrl: string | null = null;

              if (productImage) {
                const imagePath = `${selectedStoreId}/${crypto.randomUUID()}-${productImage.name}`;

                const { error: uploadError } = await supabase.storage
                  .from('product-images')
                  .upload(imagePath, productImage, {
                    contentType: productImage.type,
                    upsert: false,
                  });

                if (uploadError) {
                  console.error('PRODUCT IMAGE UPLOAD ERROR:', uploadError);
                  setProductsError('Չհաջողվեց վերբեռնել նկարը։');
                  setProductSaving(false);
                  return;
                }

                imageUrl = supabase.storage
                  .from('product-images')
                  .getPublicUrl(imagePath).data.publicUrl;
              }

              const { data, error } = await supabase
                .from('catalog_items')
                .insert({
                  store_id: selectedStoreId,
                  category_id: productCategoryId || null,
                  title_hy: productName.trim(),
                  description_hy: productDescription.trim() || null,
                  price_amd: Number(productPrice),
                  in_stock: true,
                  image_url: imageUrl,
                  sort_order: products.length,
                })
                .select(
                  'id, store_id, category_id, title_hy, description_hy, price_amd, image_url, in_stock, sort_order',
                )
                .single();

              if (error) {
                console.error('CREATE PRODUCT ERROR:', error);
                setProductsError('Չհաջողվեց ավելացնել ապրանքը։');
              } else if (data) {
                setProducts((current) => [...current, data as CatalogItem]);
                setProductName('');
                setProductDescription('');
                setProductPrice('');
                setProductCategoryId('');
                setProductImage(null);

              }

              setProductSaving(false);
            }}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {productSaving ? 'Ավելացվում է...' : '+ Ավելացնել ապրանք'}
          </button>
        </div>

        {productsError && (
          <p className="mt-3 text-sm text-rose-600">{productsError}</p>
        )}

        <div className="mt-6 space-y-3">
          <h3 className="font-medium text-slate-900">
            Ապրանքների ցանկ
          </h3>

          {productsLoading ? (
            <p className="text-sm text-slate-500">Բեռնում...</p>
          ) : products.length === 0 ? (
            <p className="text-sm text-slate-500">
              Այս խանութում դեռ ապրանքներ չկան։
            </p>
          ) : (
           products.map((product) => (
  <div
    key={product.id}
    className="rounded-lg border border-slate-200 p-3"
  >
    {product.image_url && (
      <img
        src={product.image_url}
        alt={product.title_hy}
        className="mb-3 h-24 w-24 rounded-lg object-cover"
      />
    )}

    <p className="font-medium text-slate-900">
      {product.title_hy}
    </p>

    <p className="mt-1 text-sm text-slate-600">
      {product.price_amd.toLocaleString()} դրամ
    </p>

    {product.description_hy && (
      <p className="mt-1 text-sm text-slate-500">
        {product.description_hy}
      </p>
    )}
    <button
  type="button"
  onClick={() => {
    setEditingProductId(product.id);
    setEditProductName(product.title_hy);
    setEditProductDescription(product.description_hy ?? '');
    setEditProductPrice(String(product.price_amd));
    setEditProductCategoryId(product.category_id ?? '');
    setEditProductImage(null);
  }}
  className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
>
  Փոփոխել
</button>
<button
  type="button"
  onClick={async () => {
    if (!supabase || !selectedStoreId) return;

    if (!window.confirm(`Ջնջե՞լ «${product.title_hy}» ապրանքը։`)) {
      return;
    }

    const { error } = await supabase
      .from('catalog_items')
      .delete()
      .eq('id', product.id)
      .eq('store_id', selectedStoreId);

    if (error) {
      console.error('DELETE PRODUCT ERROR:', error);
      setProductsError('Չհաջողվեց ջնջել ապրանքը։');
      return;
    }

    setProducts((current) =>
      current.filter((item) => item.id !== product.id),
    );

    if (editingProductId === product.id) {
      setEditingProductId(null);
    }
  }}
  className="ml-2 rounded-lg border border-rose-200 px-3 py-1.5 text-sm text-rose-600"
>
  Ջնջել
</button>

{editingProductId === product.id && (
  <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
    <input
      value={editProductName}
      onChange={(event) => setEditProductName(event.target.value)}
      placeholder="Ապրանքի անվանումը"
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
    />

    <textarea
      value={editProductDescription}
      onChange={(event) => setEditProductDescription(event.target.value)}
      placeholder="Նկարագրություն կամ բաղադրություն"
      rows={3}
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
    />

    <input
      type="number"
      min="0"
      step="1"
      value={editProductPrice}
      onChange={(event) => setEditProductPrice(event.target.value)}
      placeholder="Գինը՝ դրամով"
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
    />

    <select
      value={editProductCategoryId}
      onChange={(event) => setEditProductCategoryId(event.target.value)}
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
    >
      <option value="">Առանց բաժնի</option>
      {storeCategories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name_hy}
        </option>
      ))}
    </select>

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      onChange={(event) =>
        setEditProductImage(event.target.files?.[0] ?? null)
      }
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
    />

          <button
      type="button"
      disabled={
        !editProductName.trim() ||
        !editProductPrice ||
        Number(editProductPrice) < 0 ||
        !Number.isInteger(Number(editProductPrice)) ||
        productUpdating
      }
      onClick={async () => {
        if (!supabase || !selectedStoreId) return;

        setProductUpdating(true);
        setProductsError('');

        let imageUrl =
          products.find((item) => item.id === product.id)?.image_url ?? null;

        if (editProductImage) {
          const imagePath = `${selectedStoreId}/${crypto.randomUUID()}-${editProductImage.name}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(imagePath, editProductImage, {
              contentType: editProductImage.type,
              upsert: false,
            });

          if (uploadError) {
            console.error('UPDATE PRODUCT IMAGE ERROR:', uploadError);
            setProductsError('Չհաջողվեց վերբեռնել նոր նկարը։');
            setProductUpdating(false);
            return;
          }

          imageUrl = supabase.storage
            .from('product-images')
            .getPublicUrl(imagePath).data.publicUrl;
        }

        const { data, error } = await supabase
          .from('catalog_items')
          .update({
            title_hy: editProductName.trim(),
            description_hy: editProductDescription.trim() || null,
            price_amd: Number(editProductPrice),
            category_id: editProductCategoryId || null,
            image_url: imageUrl,
          })
          .eq('id', product.id)
          .eq('store_id', selectedStoreId)
          .select(
            'id, store_id, category_id, title_hy, description_hy, price_amd, image_url, in_stock, sort_order',
          )
          .single();

        if (error) {
          console.error('UPDATE PRODUCT ERROR:', error);
          setProductsError('Չհաջողվեց պահպանել փոփոխությունները։');
        } else {
          setProducts((current) =>
            current.map((item) =>
              item.id === product.id ? (data as CatalogItem) : item,
            ),
          );
          setEditingProductId(null);
          setEditProductImage(null);
        }

        setProductUpdating(false);
      }}
      className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-50"
    >
      {productUpdating ? 'Պահպանվում է...' : 'Պահպանել'}
    </button>

    <button
      type="button"
      onClick={() => setEditingProductId(null)}
      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
    >
      Չեղարկել
    </button>
  </div>
)}
  </div>
))
          )}
        </div>
      </section>

        {storesLoading ? (
          <p className="mt-3 text-sm text-slate-500">Բեռնում...</p>
        ) : storesError ? (
          <p className="mt-3 text-sm text-rose-600">{storesError}</p>
        ) : stores.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Ձեր հաշվին դեռ խանութներ կցված չեն։
          </p>
        ) : (
          <select
            value={selectedStoreId}
            onChange={(event) => setSelectedStoreId(event.target.value)}
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name_hy}
              </option>
            ))}
          </select>
        )}
      </section>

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
