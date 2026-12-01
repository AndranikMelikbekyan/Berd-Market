-- BERD MARKET Phase 1 Initial Schema & RLS
-- Timezone standard: Asia/Yerevan
-- Hosting: Hosted Supabase (PostgreSQL + RLS + Edge Functions)

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. Enums
-- ============================================================================

create type public.user_role as enum ('customer', 'store_owner', 'platform_admin');

create type public.category_layout_key as enum (
  'restaurants',
  'groceries',
  'flower_shops',
  'optics',
  'pharmacies',
  'auto_service',
  'clothing',
  'medical_centers',
  'other_services'
);

create type public.store_visibility_state as enum (
  'active',
  'grace_period',
  'restricted_name_only',
  'hidden'
);

create type public.payment_status as enum ('pending', 'confirmed', 'voided');

-- ============================================================================
-- 2. Core Reference Tables (Multi-city & Categories)
-- ============================================================================

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_hy text not null,
  name_ru text not null,
  name_en text not null,
  region_hy text not null,
  region_ru text not null,
  region_en text not null,
  timezone text not null default 'Asia/Yerevan',
  is_active boolean not null default true,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  layout_key public.category_layout_key not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. Stores (Public Name Shell) & Store Pages (Locked on Day 16+ via RLS)
-- ============================================================================

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  city_id uuid not null references public.cities(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  slug text not null unique,
  name_hy text not null,
  name_ru text not null,
  name_en text not null,
  joined_at timestamptz not null default now(),
  paid_through_month text check (paid_through_month ~ '^\d{4}-\d{2}$'),
  visibility_status public.store_visibility_state not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sensitive page details & phone/WhatsApp contacts live in store_pages so RLS
-- enforces "name-only from day 16" directly at the row level.
create table public.store_pages (
  store_id uuid primary key references public.stores(id) on delete cascade,
  description_hy text,
  description_ru text,
  description_en text,
  address_hy text,
  address_ru text,
  address_en text,
  working_hours text,
  phone text not null,
  whatsapp text,
  updated_at timestamptz not null default now()
);

create table public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  title_hy text not null,
  title_ru text not null,
  title_en text not null,
  description_hy text,
  description_ru text,
  description_en text,
  price_amd integer check (price_amd is null or price_amd >= 0),
  unit_hy text,
  unit_ru text,
  unit_en text,
  attributes jsonb not null default '{}'::jsonb,
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  billing_month text not null check (billing_month ~ '^\d{4}-\d{2}$'),
  amount_amd integer not null default 2000 check (amount_amd > 0),
  currency text not null default 'AMD',
  status public.payment_status not null default 'confirmed',
  confirmed_by uuid references public.profiles(id) on delete set null,
  confirmed_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now(),
  unique (store_id, billing_month, status)
);

-- ============================================================================
-- 4. Timezone-Aware Helper Functions (Asia/Yerevan)
-- ============================================================================

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'platform_admin'
  );
$$;

create or replace function public.compute_store_visibility(
  p_joined_at timestamptz,
  p_paid_through_month text,
  p_ref timestamptz default now()
)
returns public.store_visibility_state
language plpgsql
stable
as $$
declare
  v_now_local timestamp := p_ref at time zone 'Asia/Yerevan';
  v_join_local timestamp := p_joined_at at time zone 'Asia/Yerevan';
  v_now_ym text := to_char(v_now_local, 'YYYY-MM');
  v_join_ym text := to_char(v_join_local, 'YYYY-MM');
  v_now_day integer := extract(day from v_now_local)::integer;
  v_first_billable_ym text := to_char((date_trunc('month', v_join_local) + interval '1 month'), 'YYYY-MM');
  v_next_after_paid_ym text;
  v_first_unpaid_ym text;
begin
  -- Onboarding month remainder is free
  if v_now_ym <= v_join_ym then
    return 'active';
  end if;

  -- Paid through current month or ahead
  if p_paid_through_month is not null and p_paid_through_month >= v_now_ym then
    return 'active';
  end if;

  if p_paid_through_month is null then
    v_first_unpaid_ym := v_first_billable_ym;
  else
    v_next_after_paid_ym := to_char((to_date(p_paid_through_month || '-01', 'YYYY-MM-DD') + interval '1 month'), 'YYYY-MM');
    v_first_unpaid_ym := greatest(v_next_after_paid_ym, v_first_billable_ym);
  end if;

  -- From the 1st of the following month if still unpaid: completely hidden (not deleted)
  if v_now_ym > v_first_unpaid_ym then
    return 'hidden';
  end if;

  -- Days 1-15: grace period; day 16+: name-only restricted
  if v_now_day <= 15 then
    return 'grace_period';
  end if;

  return 'restricted_name_only';
end;
$$;

create or replace function public.is_store_catalog_accessible(p_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.stores s
    where s.id = p_store_id
      and public.compute_store_visibility(s.joined_at, s.paid_through_month) in ('active', 'grace_period')
  );
$$;

-- ============================================================================
-- 5. Row Level Security (RLS)
-- ============================================================================

alter table public.cities enable row level security;
alter table public.categories enable row level security;
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.store_pages enable row level security;
alter table public.catalog_items enable row level security;
alter table public.subscription_payments enable row level security;

-- Cities & Categories: public read for active items, admin write
create policy "Public read active cities"
  on public.cities for select
  using (is_active = true or public.is_platform_admin());

create policy "Admins manage cities"
  on public.cities for all
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

create policy "Public read active categories"
  on public.categories for select
  using (is_active = true or public.is_platform_admin());

create policy "Admins manage categories"
  on public.categories for all
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

-- Profiles
create policy "Users view own profile"
  on public.profiles for select
  using (id = auth.uid() or public.is_platform_admin());

create policy "Users update own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Stores: public sees non-hidden stores (day 16+ shows name shell only)
create policy "Public read non-hidden stores"
  on public.stores for select
  using (
    public.compute_store_visibility(joined_at, paid_through_month) <> 'hidden'
    or owner_id = auth.uid()
    or public.is_platform_admin()
  );

create policy "Owners and admins manage stores"
  on public.stores for all
  using (owner_id = auth.uid() or public.is_platform_admin())
  with check (owner_id = auth.uid() or public.is_platform_admin());

-- Store Pages: locked on day 16+ via RLS
create policy "Public read accessible store pages"
  on public.store_pages for select
  using (
    public.is_store_catalog_accessible(store_id)
    or exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins manage store pages"
  on public.store_pages for all
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  )
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  );

-- Catalog Items: locked on day 16+ via RLS
create policy "Public read accessible catalog items"
  on public.catalog_items for select
  using (
    public.is_store_catalog_accessible(store_id)
    or exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins manage catalog items"
  on public.catalog_items for all
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  )
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  );

-- Subscription Payments: visible only to store owner and platform admin
create policy "Owners and admins view subscription payments"
  on public.subscription_payments for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
    or public.is_platform_admin()
  );

create policy "Only admins write subscription payments"
  on public.subscription_payments for all
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

-- ============================================================================
-- 6. Initial Seed Data (Berd City + 9 Approved Category Layouts)
-- ============================================================================

insert into public.cities (
  slug, name_hy, name_ru, name_en, region_hy, region_ru, region_en, timezone, is_active, is_default
) values (
  'berd', 'Բերդ', 'Берд', 'Berd', 'Տավուշի մարզ', 'Тавушская область', 'Tavush Province', 'Asia/Yerevan', true, true
)
on conflict (slug) do nothing;

insert into public.categories (slug, layout_key, sort_order) values
  ('restaurants', 'restaurants', 1),
  ('groceries', 'groceries', 2),
  ('flower-shops', 'flower_shops', 3),
  ('optics', 'optics', 4),
  ('pharmacies', 'pharmacies', 5),
  ('auto-service', 'auto_service', 6),
  ('clothing', 'clothing', 7),
  ('medical-centers', 'medical_centers', 8),
  ('other-services', 'other_services', 9)
on conflict (layout_key) do nothing;
