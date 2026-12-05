import { useEffect, useState, type SyntheticEvent } from 'react';
import { CheckCircle2, PlusCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { getSupabaseClient } from '@/lib/supabase';
import { normalizeLocale } from '@/lib/locale';

type City = {
  id: string;
  name_hy: string;
  name_ru: string;
  name_en: string;
};

type Category = {
  id: string;
  slug: string;
  layout_key: string;
  sort_order: number;
};

type Owner = {
  id: string;
  full_name: string | null;
  phone: string | null;
};

type StoreForm = {
  name_hy: string;
  name_ru: string;
  name_en: string;
  slug: string;
  city_id: string;
  category_id: string;
  owner_id: string;
  phone: string;
  whatsapp: string;
  address_hy: string;
  address_ru: string;
  address_en: string;
  working_hours: string;
  description_hy: string;
  description_ru: string;
  description_en: string;
};

const emptyForm: StoreForm = {
  name_hy: '',
  name_ru: '',
  name_en: '',
  slug: '',
  city_id: '',
  category_id: '',
  owner_id: '',
  phone: '',
  whatsapp: '',
  address_hy: '',
  address_ru: '',
  address_en: '',
  working_hours: '',
  description_hy: '',
  description_ru: '',
  description_en: '',
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const translations = {
  hy: {
    heading: 'Նոր խանութ ավելացնել',
        storesHeading: 'Խանութների կառավարում',
    storeActive: 'Ակտիվ',
    storeInactive: 'Ապաակտիվ',
    activate: 'Ակտիվացնել',
    deactivate: 'Ապաակտիվացնել',
    delete: 'Ջնջել',
    confirmDelete: 'Վստա՞հ ես, որ ցանկանում ես ընդմիշտ ջնջել այս խանութը։',
    noStores: 'Խանութներ չկան։',
    nameHy: 'Անունը հայերեն',
    nameRu: 'Անունը ռուսերեն',
    nameEn: 'Անունը անգլերեն',
    slug: 'Հղման հասցե (slug)',
    city: 'Քաղաք',
    category: 'Կատեգորիա',
    owner: 'Խանութի սեփականատեր',
    phone: 'Հեռախոս',
    whatsapp: 'WhatsApp',
    addressHy: 'Հասցե հայերեն',
    addressRu: 'Հասցե ռուսերեն',
    addressEn: 'Հասցե անգլերեն',
    hours: 'Աշխատանքային ժամեր',
    descriptionHy: 'Նկարագրություն հայերեն',
    descriptionRu: 'Նկարագրություն ռուսերեն',
    descriptionEn: 'Նկարագրություն անգլերեն',
    save: 'Ստեղծել խանութը',
    saving: 'Պահպանվում է...',
    loading: 'Տվյալները բեռնվում են...',
    choose: 'Ընտրել',
    noOwners: 'Սեփականատերեր չկան։ Նախ ստեղծիր օգտատիրոջ հաշիվ։',
    required: 'Լրացրու բոլոր պարտադիր դաշտերը։',
    invalidSlug: 'Slug-ը պետք է պարունակի միայն փոքրատառ անգլերեն տառեր, թվեր և գծիկներ։',
    success: 'Խանութը հաջողությամբ ստեղծվեց։',
    loadError: 'Չհաջողվեց բեռնել տվյալները։',
    saveError: 'Չհաջողվեց ստեղծել խանութը։',
  },
  ru: {
    heading: 'Добавить магазин',
        storesHeading: 'Управление магазинами',
    storeActive: 'Активен',
    storeInactive: 'Неактивен',
    activate: 'Активировать',
    deactivate: 'Деактивировать',
    delete: 'Удалить',
    confirmDelete: 'Вы уверены, что хотите удалить этот магазин навсегда?',
    noStores: 'Магазинов нет.',
    nameHy: 'Название на армянском',
    nameRu: 'Название на русском',
    nameEn: 'Название на английском',
    slug: 'Адрес страницы (slug)',
    city: 'Город',
    category: 'Категория',
    owner: 'Владелец магазина',
    phone: 'Телефон',
    whatsapp: 'WhatsApp',
    addressHy: 'Адрес на армянском',
    addressRu: 'Адрес на русском',
    addressEn: 'Адрес на английском',
    hours: 'Часы работы',
    descriptionHy: 'Описание на армянском',
    descriptionRu: 'Описание на русском',
    descriptionEn: 'Описание на английском',
    save: 'Создать магазин',
    saving: 'Сохранение...',
    loading: 'Загрузка данных...',
    choose: 'Выбрать',
    noOwners: 'Нет владельцев. Сначала создай аккаунт пользователя.',
    required: 'Заполни все обязательные поля.',
    invalidSlug: 'Slug должен содержать только строчные английские буквы, цифры и дефисы.',
    success: 'Магазин успешно создан.',
    loadError: 'Не удалось загрузить данные.',
    saveError: 'Не удалось создать магазин.',
  },
  en: {
    heading: 'Add a new store',
        storesHeading: 'Store management',
    storeActive: 'Active',
    storeInactive: 'Inactive',
    activate: 'Activate',
    deactivate: 'Deactivate',
    delete: 'Delete',
    confirmDelete: 'Are you sure you want to permanently delete this store?',
    noStores: 'No stores found.',
    nameHy: 'Name in Armenian',
    nameRu: 'Name in Russian',
    nameEn: 'Name in English',
    slug: 'Page address (slug)',
    city: 'City',
    category: 'Category',
    owner: 'Store owner',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    addressHy: 'Address in Armenian',
    addressRu: 'Address in Russian',
    addressEn: 'Address in English',
    hours: 'Working hours',
    descriptionHy: 'Description in Armenian',
    descriptionRu: 'Description in Russian',
    descriptionEn: 'Description in English',
    save: 'Create store',
    saving: 'Saving...',
    loading: 'Loading data...',
    choose: 'Select',
    noOwners: 'No owners found. Create a user account first.',
    required: 'Fill in all required fields.',
    invalidSlug: 'Slug must contain lowercase English letters, numbers and hyphens only.',
    success: 'Store created successfully.',
    loadError: 'Could not load data.',
    saveError: 'Could not create the store.',
  },
};

export function PlatformAdminPage() {
  const { i18n, t } = useTranslation();
  const locale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);
  const labels = translations[locale];

  const [cities, setCities] = useState<City[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  type ManagedStore = {
  id: string;
  name_hy: string;
  name_ru: string;
  name_en: string;
  slug: string;
  is_active: boolean;
};

const [stores, setStores] = useState<ManagedStore[]>([]);
const [storesLoading, setStoresLoading] = useState(false);
async function loadStores() {
  setStoresLoading(true);

  const supabase = getSupabaseClient();
  if (!supabase) {
  setStores([]);
  setStoresLoading(false);
  return;
}

  const { data, error } = await supabase
    .from('stores')
    .select('id, name_hy, name_ru, name_en, slug, is_active')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Խանութների բեռնման սխալ:', error);
    setStores([]);
  } else {
    setStores(data ?? []);
  }

  setStoresLoading(false);
}

  const [form, setForm] = useState<StoreForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    void loadStores();
    let cancelled = false;

    async function loadData() {
      const supabase = getSupabaseClient();
      console.log('Supabase client:', supabase);

      if (!supabase) {
        setError('Supabase connection is not configured.');
        setLoading(false);
        return;
      }

      setLoading(true);

      const [cityResult, categoryResult, ownerResult] = await Promise.all([
        supabase
          .from('cities')
          .select('id, name_hy, name_ru, name_en')
          .eq('is_active', true)
          .order('name_en'),

        supabase
          .from('categories')
          .select('id, slug, layout_key, sort_order')
          .eq('is_active', true)
          .order('sort_order'),

        supabase
          .from('profiles')
          .select('id, full_name, phone')
          .eq('role', 'store_owner')
          .order('created_at'),
      ]);

      if (cancelled) return;
 
      if (cityResult.error || categoryResult.error || ownerResult.error) {
        setError(
  cityResult.error?.message ||
  categoryResult.error?.message ||
  ownerResult.error?.message ||
  labels.loadError
);
      } else {
        const cityRows = (cityResult.data ?? []) as City[];
        const categoryRows = (categoryResult.data ?? []) as Category[];
        const ownerRows = (ownerResult.data ?? []) as Owner[];

        setCities(cityRows);
        setCategories(categoryRows);
        setOwners(ownerRows);

        setForm((current) => ({
          ...current,
          city_id: current.city_id || cityRows[0]?.id || '',
          category_id: current.category_id || categoryRows[0]?.id || '',
          // owner_id: current.owner_id || ownerRows[0]?.id || '',

        }));
      }

      setLoading(false);
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [labels.loadError]);

  function updateField(field: keyof StoreForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    
    event.preventDefault();

    const supabase = getSupabaseClient();

    if (!supabase || saving) return;

    setError('');
    setSuccess('');

    const requiredFields = [
      form.name_hy,
      form.name_ru,
      form.name_en,
      form.slug,
      form.city_id,
      form.category_id,
      form.owner_id,
      form.phone,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      setError(labels.required);
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      setError(labels.invalidSlug);
      return;
    }

    setSaving(true);

    let createdStoreId: string | null = null;
    try {
      const { data: store, error: storeError } = await supabase
        .from('stores')
        .insert({
          owner_id: form.owner_id,
          city_id: form.city_id,
          category_id: form.category_id,
          slug: form.slug.trim(),
          name_hy: form.name_hy.trim(),
          name_ru: form.name_ru.trim(),
          name_en: form.name_en.trim(),
        })
        .select('id')
        .single();

      if (storeError) {
  console.error('STORE INSERT ERROR:', storeError);
  throw storeError;
}

      createdStoreId = store.id;

      const { error: pageError } = await supabase
        .from('store_pages')
        .insert({
          store_id: store.id,
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim() || null,
          address_hy: form.address_hy.trim() || null,
          address_ru: form.address_ru.trim() || null,
          address_en: form.address_en.trim() || null,
          working_hours: form.working_hours.trim() || null,
          description_hy: form.description_hy.trim() || null,
          description_ru: form.description_ru.trim() || null,
          description_en: form.description_en.trim() || null,
        });

      if (pageError) throw pageError;

      setSuccess(labels.success);
      setForm((current) => ({
  ...emptyForm,
  city_id: current.city_id,
  category_id: current.category_id,
  owner_id: '',
}));
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : labels.saveError;

      if (createdStoreId) {
        const { error: cleanupError } = await supabase
          .from('stores')
          .delete()
          .eq('id', createdStoreId);

        if (cleanupError) {
          setError(message + ' Cleanup failed. Store ID: ' + createdStoreId);
        } else {
          setError(message + ' Partial store record was removed.');
        }
      } else {
        setError(message);
      }
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

  const labelClass = 'mb-1 block text-sm font-medium text-slate-700';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h1 className="text-2xl font-bold text-slate-900">
          {t('modules.platformAdmin.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {t('modules.platformAdmin.subtitle')}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="mb-6 flex items-center gap-3">
          <PlusCircle className="h-6 w-6 text-blue-600" />
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          {labels.storesHeading}
        </h2>

        {storesLoading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
            <RefreshCw className="h-4 w-4 animate-spin" />
            {labels.loading}
          </div>
        ) : stores.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            {labels.noStores}
          </p>
        ) : (
          <div className="space-y-3">
            {stores.map((store) => (
              <div
                key={store.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {locale === 'ru'
                      ? store.name_ru
                      : locale === 'en'
                        ? store.name_en
                        : store.name_hy}
                  </p>
                  <p className="text-xs text-slate-500">
                    /{store.slug}
                  </p>
                  <span
                    className={`mt-2 inline-block rounded-full px-2 py-1 text-xs ${
                      store.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {store.is_active
                      ? labels.storeActive
                      : labels.storeInactive}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const supabase = getSupabaseClient();
                      if (!supabase) return;

                      const { error } = await supabase
                        .from('stores')
                        .update({ is_active: !store.is_active })
                        .eq('id', store.id);

                      if (error) {
                        console.error(error);
                        alert(error.message);
                        return;
                      }

                      await loadStores();
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
                  >
                    {store.is_active
                      ? labels.deactivate
                      : labels.activate}
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(labels.confirmDelete)) return;

                      const supabase = getSupabaseClient();
                      if (!supabase) return;

                      const { error } = await supabase
                        .from('stores')
                        .delete()
                        .eq('id', store.id);

                      if (error) {
                        console.error(error);
                        alert(error.message);
                        return;
                      }

                      await loadStores();
                    }}
                    className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                  >
                    {labels.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
          <h2 className="text-lg font-semibold text-slate-900">
            {labels.heading}
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
            <RefreshCw className="h-4 w-4 animate-spin" />
            {labels.loading}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelClass}>{labels.nameHy} *</label>
                <input
                  className={inputClass}
                  value={form.name_hy}
                  onChange={(e) => updateField('name_hy', e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>{labels.nameRu} *</label>
                <input
                  className={inputClass}
                  value={form.name_ru}
                  onChange={(e) => updateField('name_ru', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>{labels.nameEn} *</label>
                <input
                  className={inputClass}
                  value={form.name_en}
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm((current) => ({
                      ...current,
                      name_en: value,
                      slug: slugify(value),
                    }));
                  }}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelClass}>{labels.slug} *</label>
                <input
                  className={inputClass}
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>{labels.city} *</label>
                <select
                  className={inputClass}
                  value={form.city_id}
                  onChange={(e) => updateField('city_id', e.target.value)}
                  required
                >
                  <option value="">{labels.choose}</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {locale === 'ru'
                        ? city.name_ru
                        : locale === 'en'
                          ? city.name_en
                          : city.name_hy}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>{labels.category} *</label>
                <select
                  className={inputClass}
                  value={form.category_id}
                  onChange={(e) => updateField('category_id', e.target.value)}
                  required
                >
                  <option value="">{labels.choose}</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {t('categories.items.' + category.layout_key + '.name', {
  defaultValue: category.slug,
})}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>{labels.owner} *</label>
                <select
                  className={inputClass}
                  value={form.owner_id}
                  onChange={(e) => updateField('owner_id', e.target.value)}
                  required
                >
                  <option value="">{labels.choose}</option>
                  {owners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                     {owner.full_name || owner.phone || owner.id.slice(0, 8)}
                    </option>
                  ))}
                </select>
                {owners.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    {labels.noOwners}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>{labels.phone} *</label>
                <input
                  className={inputClass}
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>{labels.whatsapp}</label>
                <input
                  className={inputClass}
                  type="tel"
                  value={form.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>{labels.hours}</label>
                <input
                  className={inputClass}
                  placeholder="09:00 - 18:00"
                  value={form.working_hours}
                  onChange={(e) => updateField('working_hours', e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelClass}>{labels.addressHy}</label>
                <input
                  className={inputClass}
                  value={form.address_hy}
                  onChange={(e) => updateField('address_hy', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>{labels.addressRu}</label>
                <input
                  className={inputClass}
                  value={form.address_ru}
                  onChange={(e) => updateField('address_ru', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>{labels.addressEn}</label>
                <input
                  className={inputClass}
                  value={form.address_en}
                  onChange={(e) => updateField('address_en', e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelClass}>{labels.descriptionHy}</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.description_hy}
                  onChange={(e) => updateField('description_hy', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>{labels.descriptionRu}</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.description_ru}
                  onChange={(e) => updateField('description_ru', e.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>{labels.descriptionEn}</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.description_en}
                  onChange={(e) => updateField('description_en', e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 className="h-4 w-4" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={
                saving ||
                cities.length === 0 ||
                categories.length === 0 ||
                owners.length === 0
              }
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? labels.saving : labels.save}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}