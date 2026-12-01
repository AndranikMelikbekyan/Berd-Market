import type { CatalogItem, StoreSummary, SubscriptionPaymentRecord } from '@/types/domain';

export const PHASE1_SAMPLE_STORES: readonly StoreSummary[] = [
  {
    id: 'store-tavush-kitchen',
    slug: 'tavush-kitchen',
    citySlug: 'berd',
    categoryLayout: 'restaurants',
    name: {
      hy: 'Տավուշի Համը Ռեստորան',
      ru: 'Ресторан Вкус Тавуша',
      en: 'Tavush Taste Restaurant',
    },
    shortDescription: {
      hy: 'Ավանդական խորոված, թոնրի լավաշ և տնական ճաշատեսակներ',
      ru: 'Традиционный шашлык, лаваш из тандыра и домашняя кухня',
      en: 'Traditional grill, tonir lavash, and homemade dishes',
    },
    address: {
      hy: 'ք. Բերդ, Անկախության փող. 12',
      ru: 'г. Берд, ул. Анкахутян 12',
      en: '12 Ankakhutyan St, Berd',
    },
    workingHours: '10:00 – 23:00',
    contact: {
      phone: '+37494000001',
      whatsapp: '+37494000001',
    },
    visibilityState: 'active',
    joinedAtIso: '2026-11-10T10:00:00+04:00',
    paidThroughMonth: '2026-12',
  },
  {
    id: 'store-berd-fresh',
    slug: 'berd-fresh-market',
    citySlug: 'berd',
    categoryLayout: 'groceries',
    name: {
      hy: 'Բերդ Ֆրեշ Մթերային',
      ru: 'Продуктовый Берд Фреш',
      en: 'Berd Fresh Grocery',
    },
    shortDescription: {
      hy: 'Թարմ միրգ, բանջարեղեն, կաթնամթերք և ամենօրյա ապրանքներ',
      ru: 'Свежие фрукты, овощи, молочные продукты и товары на каждый день',
      en: 'Fresh produce, dairy, and daily grocery essentials',
    },
    address: {
      hy: 'ք. Բերդ, Մաշտոցի փող. 4',
      ru: 'г. Берд, ул. Маштоца 4',
      en: '4 Mashtots St, Berd',
    },
    workingHours: '08:30 – 22:00',
    contact: {
      phone: '+37494000002',
      whatsapp: '+37494000002',
    },
    visibilityState: 'grace_period',
    joinedAtIso: '2026-10-05T09:00:00+04:00',
    paidThroughMonth: '2026-11',
  },
  {
    id: 'store-flora-berd',
    slug: 'flora-berd',
    citySlug: 'berd',
    categoryLayout: 'flower_shops',
    name: {
      hy: 'Ֆլորա Ծաղկի Սրահ',
      ru: 'Цветочный салон Флора',
      en: 'Flora Flower Studio',
    },
    shortDescription: {
      hy: 'Թարմ ծաղկեփնջեր և տոնական կոմպոզիցիաներ',
      ru: 'Свежие букеты и праздничные композиции',
      en: 'Fresh bouquets and event arrangements',
    },
    address: {
      hy: 'ք. Բերդ, Լևոն Բեկի փող. 18',
      ru: 'г. Берд, ул. Левон Бека 18',
      en: '18 Levon Bek St, Berd',
    },
    workingHours: '09:00 – 20:00',
    contact: {
      phone: '+37494000003',
      whatsapp: '+37494000003',
    },
    visibilityState: 'restricted_name_only',
    joinedAtIso: '2026-09-12T12:00:00+04:00',
    paidThroughMonth: '2026-11',
  },
];

export const PHASE1_SAMPLE_ITEMS: readonly CatalogItem[] = [
  {
    id: 'item-1',
    storeId: 'store-tavush-kitchen',
    title: {
      hy: 'Խոզի խորոված (բաժին)',
      ru: 'Шашлык из свинины (порция)',
      en: 'Pork Khorovats (portion)',
    },
    description: {
      hy: 'Մատուցվում է տաք լավաշով և սոխով',
      ru: 'Подаётся с горячим лавашом и луком',
      en: 'Served with warm lavash and onions',
    },
    priceAmd: 3500,
    unitLabel: { hy: '350 գ', ru: '350 г', en: '350 g' },
    inStock: true,
  },
  {
    id: 'item-2',
    storeId: 'store-berd-fresh',
    title: {
      hy: 'Տավուշի լեռնային մեղր',
      ru: 'Горный мёд Тавуша',
      en: 'Tavush Mountain Honey',
    },
    priceAmd: 4500,
    unitLabel: { hy: '1 կգ', ru: '1 кг', en: '1 kg' },
    inStock: true,
  },
];

export const PHASE1_SAMPLE_PAYMENTS: readonly SubscriptionPaymentRecord[] = [
  {
    id: 'pay-1',
    storeId: 'store-tavush-kitchen',
    billingMonth: '2026-12',
    amountAmd: 2000,
    currency: 'AMD',
    status: 'confirmed',
    confirmedAtIso: '2026-12-01T10:15:00+04:00',
    confirmedByAdminId: 'admin-1',
    note: 'Monthly subscription confirmed',
  },
];
