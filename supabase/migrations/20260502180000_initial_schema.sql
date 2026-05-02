create extension if not exists pgcrypto;

create type public.app_role as enum ('owner', 'manager', 'staff');
create type public.subscription_plan as enum ('starter', 'pro', 'business');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'canceled', 'inactive');
create type public.order_status as enum ('pending', 'confirmed', 'in_delivery', 'completed', 'cancelled');
create type public.order_source as enum ('telegram_webapp', 'manual');
create type public.stock_status as enum ('in_stock', 'low_stock', 'out_of_stock');

create sequence if not exists public.order_number_seq start with 1000 increment by 1;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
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
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = timezone('utc', now());

  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  is_super_admin boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  city text not null,
  phone text not null,
  delivery_zones jsonb not null default '[]'::jsonb,
  subscription_plan public.subscription_plan not null default 'starter',
  is_active boolean not null default true,
  suspended_at timestamptz,
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.shop_users (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null default 'owner',
  created_at timestamptz not null default timezone('utc', now()),
  unique (shop_id, user_id)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  title text not null,
  slug text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (shop_id, slug)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  slug text not null,
  description text,
  short_description text,
  price numeric(10, 2) not null check (price >= 0),
  old_price numeric(10, 2) check (old_price is null or old_price >= 0),
  image_url text,
  gallery jsonb not null default '[]'::jsonb,
  stock_status public.stock_status not null default 'in_stock',
  featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (shop_id, slug)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  last_order_at timestamptz,
  total_orders integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (shop_id, phone)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete set null,
  order_number bigint not null default nextval('public.order_number_seq'),
  status public.order_status not null default 'pending',
  currency text not null default 'USD',
  subtotal numeric(10, 2) not null default 0,
  delivery_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  delivery_name text not null,
  delivery_phone text not null,
  delivery_address text not null,
  delivery_note text,
  delivery_at timestamptz,
  source public.order_source not null default 'telegram_webapp',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  title text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  total_price numeric(10, 2) not null check (total_price >= 0),
  image_url text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null unique references public.shops (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_checkout_session_id text,
  plan public.subscription_plan not null default 'starter',
  status public.subscription_status not null default 'inactive',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.shop_settings (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null unique references public.shops (id) on delete cascade,
  telegram_chat_id text,
  support_phone text,
  support_url text,
  telegram_handle text,
  delivery_fee numeric(10, 2) not null default 0,
  currency text not null default 'USD',
  checkout_enabled boolean not null default true,
  hero_title text,
  hero_subtitle text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_shop_users_user_id on public.shop_users (user_id);
create index if not exists idx_categories_shop_id on public.categories (shop_id);
create index if not exists idx_products_shop_id on public.products (shop_id);
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_featured on public.products (shop_id, featured);
create index if not exists idx_customers_shop_id on public.customers (shop_id);
create index if not exists idx_orders_shop_id on public.orders (shop_id);
create index if not exists idx_orders_customer_id on public.orders (customer_id);
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_subscriptions_shop_id on public.subscriptions (shop_id);

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and is_super_admin = true
  );
$$;

create or replace function public.is_shop_member(target_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.shop_users
    where shop_id = target_shop_id and user_id = auth.uid()
  ) or public.is_super_admin();
$$;

create or replace function public.is_shop_owner(target_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.shop_users
    where shop_id = target_shop_id
      and user_id = auth.uid()
      and role = 'owner'
  ) or public.is_super_admin();
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create trigger shops_set_updated_at
before update on public.shops
for each row
execute function public.set_updated_at();

create trigger categories_set_updated_at
before update on public.categories
for each row
execute function public.set_updated_at();

create trigger products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

create trigger customers_set_updated_at
before update on public.customers
for each row
execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row
execute function public.set_updated_at();

create trigger shop_settings_set_updated_at
before update on public.shop_settings
for each row
execute function public.set_updated_at();

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.shop_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.subscriptions enable row level security;
alter table public.shop_settings enable row level security;

create policy "profiles self read"
on public.profiles
for select
using (id = auth.uid() or public.is_super_admin());

create policy "profiles self update"
on public.profiles
for update
using (id = auth.uid() or public.is_super_admin())
with check (id = auth.uid() or public.is_super_admin());

create policy "shops members manage"
on public.shops
for all
using (public.is_shop_member(id))
with check (public.is_shop_member(id) or created_by = auth.uid());

create policy "shops public read active"
on public.shops
for select
using (is_active = true or public.is_shop_member(id));

create policy "shop users members read"
on public.shop_users
for select
using (user_id = auth.uid() or public.is_shop_member(shop_id));

create policy "shop users owners manage"
on public.shop_users
for all
using (public.is_shop_owner(shop_id))
with check (public.is_shop_owner(shop_id));

create policy "categories members manage"
on public.categories
for all
using (public.is_shop_member(shop_id))
with check (public.is_shop_member(shop_id));

create policy "categories public read active"
on public.categories
for select
using (
  is_active = true
  and exists (
    select 1 from public.shops
    where shops.id = categories.shop_id and shops.is_active = true
  )
);

create policy "products members manage"
on public.products
for all
using (public.is_shop_member(shop_id))
with check (public.is_shop_member(shop_id));

create policy "products public read active"
on public.products
for select
using (
  is_active = true
  and exists (
    select 1 from public.shops
    where shops.id = products.shop_id and shops.is_active = true
  )
);

create policy "customers members manage"
on public.customers
for all
using (public.is_shop_member(shop_id))
with check (public.is_shop_member(shop_id));

create policy "orders members manage"
on public.orders
for all
using (public.is_shop_member(shop_id))
with check (public.is_shop_member(shop_id));

create policy "order items members manage"
on public.order_items
for all
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and public.is_shop_member(orders.shop_id)
  )
)
with check (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and public.is_shop_member(orders.shop_id)
  )
);

create policy "subscriptions members manage"
on public.subscriptions
for all
using (public.is_shop_member(shop_id))
with check (public.is_shop_member(shop_id));

create policy "shop settings members manage"
on public.shop_settings
for all
using (public.is_shop_member(shop_id))
with check (public.is_shop_member(shop_id));

insert into storage.buckets (id, name, public)
values ('shop-assets', 'shop-assets', true)
on conflict (id) do nothing;

create policy "public can read shop assets"
on storage.objects
for select
using (bucket_id = 'shop-assets');

create policy "shop members can upload assets"
on storage.objects
for insert
with check (
  bucket_id = 'shop-assets'
  and (storage.foldername(name))[1] = 'shops'
  and public.is_shop_member((storage.foldername(name))[2]::uuid)
);

create policy "shop members can update assets"
on storage.objects
for update
using (
  bucket_id = 'shop-assets'
  and (storage.foldername(name))[1] = 'shops'
  and public.is_shop_member((storage.foldername(name))[2]::uuid)
)
with check (
  bucket_id = 'shop-assets'
  and (storage.foldername(name))[1] = 'shops'
  and public.is_shop_member((storage.foldername(name))[2]::uuid)
);

create policy "shop members can delete assets"
on storage.objects
for delete
using (
  bucket_id = 'shop-assets'
  and (storage.foldername(name))[1] = 'shops'
  and public.is_shop_member((storage.foldername(name))[2]::uuid)
);
