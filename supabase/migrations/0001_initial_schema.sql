-- BERD MARKET Phase 1 Initial Schema & RLS
-- Timezone standard: Asia/Yerevan
-- Hosting: Hosted Supabase (PostgreSQL + RLS + Edge Functions)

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

create unique index uq_cities_single_default
  on public.cities (is_default)
  where is_default = true;

create index idx_cities_active
  on public.cities (is_active);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  layout_key public.category_layout_key not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_categories_active_sort
  on public.categories (is_active, sort_order);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3. Stores, Store Pages (Locked on Day 16+ via RLS), Catalog & Payments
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
  paid_through_month text check (
    paid_through_month is null or paid_through_month ~ '^\d{4}-(0[1-9]|1[0-2])$'
  ),
  visibility_status public.store_visibility_state not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_stores_city_id on public.stores (city_id);
create index idx_stores_category_id on public.stores (category_id);
create index idx_stores_owner_id on public.stores (owner_id);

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

create index idx_catalog_items_store_sort
  on public.catalog_items (store_id, sort_order);

create table public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  billing_month text not null check (billing_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  amount_amd integer not null default 2000 check (amount_amd > 0),
  currency text not null default 'AMD',
  status public.payment_status not null default 'confirmed',
  confirmed_by uuid references public.profiles(id) on delete set null,
  confirmed_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);

-- Allow multiple pending/voided attempts in history, but at most one confirmed
-- payment per store per billing month.
create unique index uq_subscription_payments_confirmed_month
  on public.subscription_payments (store_id, billing_month)
  where status = 'confirmed';

create index idx_subscription_payments_store_month
  on public.subscription_payments (store_id, billing_month desc);

-- ============================================================================
-- 4. Security, Timestamp & Timezone-Aware Functions (Asia/Yerevan)
-- ============================================================================

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select auth.uid()) is not null
    and exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'platform_admin'
    ),
    false
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    'customer',
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(trim(coalesce(new.phone, new.raw_user_meta_data ->> 'phone', '')), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_user in ('anon', 'authenticated') and not public.is_platform_admin() then
      raise exception 'Forbidden: only platform admins can change user roles';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.protect_store_admin_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_platform_admin() then
    if new.owner_id is distinct from old.owner_id
      or new.joined_at is distinct from old.joined_at
      or new.paid_through_month is distinct from old.paid_through_month
      or new.visibility_status is distinct from old.visibility_status
    then
      raise exception 'Forbidden: only platform admins can modify store ownership or billing fields';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.compute_store_visibility(
  p_joined_at timestamptz,
  p_paid_through_month text,
  p_ref timestamptz default now()
)
returns public.store_visibility_state
language plpgsql
stable
set search_path = public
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

-- Safe public directory listing: returns only public fields allowed by
-- subscription visibility rules and never exposes owner_id or billing data.
create or replace function public.list_public_stores(
  p_city_id uuid default null,
  p_category_id uuid default null
)
returns table (
  id uuid,
  city_id uuid,
  category_id uuid,
  slug text,
  name_hy text,
  name_ru text,
  name_en text,
  effective_visibility public.store_visibility_state
)
language sql
stable
security definer
set search_path = public
as $$
  select
    s.id,
    s.city_id,
    s.category_id,
    s.slug,
    s.name_hy,
    s.name_ru,
    s.name_en,
    v.state as effective_visibility
  from public.stores s
  cross join lateral (
    select public.compute_store_visibility(s.joined_at, s.paid_through_month) as state
  ) v
  where v.state <> 'hidden'
    and (p_city_id is null or s.city_id = p_city_id)
    and (p_category_id is null or s.category_id = p_category_id)
  order by s.name_hy asc;
$$;

grant execute on function public.list_public_stores(uuid, uuid) to anon, authenticated;

-- Admin-controlled manual payment confirmation:
-- Records confirmed payment in history (default 2,000 AMD, no extra fees)
-- and immediately updates paid_through_month and visibility_status.
create or replace function public.admin_confirm_store_payment(
  p_store_id uuid,
  p_billing_month text,
  p_amount_amd integer default 2000,
  p_note text default null
)
returns public.store_visibility_state
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store public.stores%rowtype;
  v_next_paid_through text;
  v_next_visibility public.store_visibility_state;
  v_jwt_role text := coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    ''
  );
begin
  if (select auth.uid()) is not null then
    if not public.is_platform_admin() then
      raise exception 'Forbidden: platform_admin required';
    end if;
  elsif v_jwt_role <> 'service_role'
    and session_user not in ('postgres', 'supabase_admin')
  then
    raise exception 'Forbidden: platform_admin or service_role required';
  end if;

  if p_billing_month is null or p_billing_month !~ '^\d{4}-(0[1-9]|1[0-2])$' then
    raise exception 'Invalid billing_month format (expected YYYY-MM with month 01-12)';
  end if;

  if p_amount_amd is null or p_amount_amd <= 0 then
    raise exception 'Invalid amount_amd (must be positive)';
  end if;

  select * into v_store
  from public.stores
  where id = p_store_id
  for update;

  if not found then
    raise exception 'Store not found';
  end if;

  insert into public.subscription_payments (
    store_id,
    billing_month,
    amount_amd,
    currency,
    status,
    confirmed_by,
    confirmed_at,
    note
  ) values (
    p_store_id,
    p_billing_month,
    p_amount_amd,
    'AMD',
    'confirmed',
    (select auth.uid()),
    now(),
    p_note
  );

  v_next_paid_through := case
    when v_store.paid_through_month is null then p_billing_month
    else greatest(v_store.paid_through_month, p_billing_month)
  end;

  v_next_visibility := public.compute_store_visibility(v_store.joined_at, v_next_paid_through);

  update public.stores
  set
    paid_through_month = v_next_paid_through,
    visibility_status = v_next_visibility
  where id = p_store_id;

  return v_next_visibility;
end;
$$;

revoke all on function public.admin_confirm_store_payment(uuid, text, integer, text) from public, anon;
grant execute on function public.admin_confirm_store_payment(uuid, text, integer, text) to authenticated, service_role;

-- ============================================================================
-- 5. Triggers
-- ============================================================================

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create trigger trg_profiles_protect_role
  before update on public.profiles
  for each row
  execute function public.protect_profile_role();

create trigger trg_stores_updated_at
  before update on public.stores
  for each row
  execute function public.set_updated_at();

create trigger trg_stores_protect_admin_fields
  before update on public.stores
  for each row
  execute function public.protect_store_admin_fields();

create trigger trg_store_pages_updated_at
  before update on public.store_pages
  for each row
  execute function public.set_updated_at();

create trigger trg_catalog_items_updated_at
  before update on public.catalog_items
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- 6. Row Level Security (RLS)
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

create policy "Admins insert cities"
  on public.cities for insert
  with check (public.is_platform_admin());

create policy "Admins update cities"
  on public.cities for update
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

create policy "Admins delete cities"
  on public.cities for delete
  using (public.is_platform_admin());

create policy "Public read active categories"
  on public.categories for select
  using (is_active = true or public.is_platform_admin());

create policy "Admins insert categories"
  on public.categories for insert
  with check (public.is_platform_admin());

create policy "Admins update categories"
  on public.categories for update
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

create policy "Admins delete categories"
  on public.categories for delete
  using (public.is_platform_admin());

-- Profiles: users read/update own non-role fields; admins manage profiles & roles
create policy "Users and admins view profiles"
  on public.profiles for select
  using (id = (select auth.uid()) or public.is_platform_admin());

create policy "Users update own profile"
  on public.profiles for update
  using (id = (select auth.uid()) or public.is_platform_admin())
  with check (id = (select auth.uid()) or public.is_platform_admin());

create policy "Admins insert profiles"
  on public.profiles for insert
  with check (public.is_platform_admin());

create policy "Admins delete profiles"
  on public.profiles for delete
  using (public.is_platform_admin());

-- Stores: direct table reads restricted to owner and platform_admin so public
-- users never see owner_id or billing fields (public uses list_public_stores).
create policy "Owners and admins view stores"
  on public.stores for select
  using (owner_id = (select auth.uid()) or public.is_platform_admin());

create policy "Admins create stores"
  on public.stores for insert
  with check (public.is_platform_admin());

create policy "Owners and admins update permitted store fields"
  on public.stores for update
  using (owner_id = (select auth.uid()) or public.is_platform_admin())
  with check (owner_id = (select auth.uid()) or public.is_platform_admin());

create policy "Admins delete stores"
  on public.stores for delete
  using (public.is_platform_admin());

-- Store Pages: locked on day 16+ via RLS for public users
create policy "Public read accessible store pages"
  on public.store_pages for select
  using (
    public.is_store_catalog_accessible(store_id)
    or exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins insert store pages"
  on public.store_pages for insert
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins update store pages"
  on public.store_pages for update
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  )
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins delete store pages"
  on public.store_pages for delete
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

-- Catalog Items: locked on day 16+ via RLS for public users
create policy "Public read accessible catalog items"
  on public.catalog_items for select
  using (
    public.is_store_catalog_accessible(store_id)
    or exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins insert catalog items"
  on public.catalog_items for insert
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins update catalog items"
  on public.catalog_items for update
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  )
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Owners and admins delete catalog items"
  on public.catalog_items for delete
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

-- Subscription Payments: visible only to store owner and platform admin; managed only by admins
create policy "Owners and admins view subscription payments"
  on public.subscription_payments for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = (select auth.uid())
    )
    or public.is_platform_admin()
  );

create policy "Admins insert subscription payments"
  on public.subscription_payments for insert
  with check (public.is_platform_admin());

create policy "Admins update subscription payments"
  on public.subscription_payments for update
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

create policy "Admins delete subscription payments"
  on public.subscription_payments for delete
  using (public.is_platform_admin());

-- ============================================================================
-- 7. Initial Seed Data (Berd City + 9 Approved Category Layouts)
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
