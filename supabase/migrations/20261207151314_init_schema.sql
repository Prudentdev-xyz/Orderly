-- Orderly V0 schema
-- Source of truth: Docs/Architecture.md sections 7 and 10.
--
-- Rules this file enforces:
--   * Money is whole kobo (bigint), never decimals.
--   * Every seller-owned row carries seller_id, and row-level security (RLS)
--     limits each seller to her own rows.
--   * Child rows must belong to the same seller as their parent. Composite
--     foreign keys (parent_id, seller_id) make cross-seller links impossible.
--   * The public (anon) can read only published stores, their categories,
--     and their visible products and variants. Nothing else.
--   * Orders, order items, payments and payout accounts are written only by
--     the server with the secret key (totals are computed on the server and
--     only the provider's signed notification marks an order paid). Sellers
--     can read their own; buyers reach an order only through the server, by
--     its long random token.
--   * New tables are not exposed to the Data API by default, so access is
--     granted table by table below.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.order_state as enum (
  'unpaid', 'paid', 'shipped', 'completed', 'cancelled', 'expired'
);

create type public.order_source as enum ('link', 'store', 'pos');

create type public.payment_state as enum ('pending', 'success', 'failed', 'flagged');

create type public.store_theme as enum (
  'black-white', 'dark-mode', 'cream-brown', 'deep-green', 'navy',
  'royal-blue', 'soft-pink', 'warm-red', 'sunset-orange', 'gold-black'
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 64 hex characters (about 244 random bits) for order links.
create function public.new_order_token()
returns text
language sql
volatile
set search_path = ''
as $$
  select replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
$$;

-- ---------------------------------------------------------------------------
-- sellers: one row per signed-in seller (id = auth user id)
-- ---------------------------------------------------------------------------

create table public.sellers (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  whatsapp_number text not null check (whatsapp_number ~ '^\+?[0-9]{7,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- stores: the public store's settings (one per seller in V0)
-- ---------------------------------------------------------------------------

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null unique references public.sellers (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  slug text not null unique check (
    slug ~ '^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$'
    and slug not in ('app', 'api', 'login', 'logout', 'admin', 'o', 's', 'store', 'stores', 'orderly', 'www', 'help', 'support')
  ),
  logo_path text,
  cover_path text,
  theme public.store_theme not null default 'black-white',
  about text check (length(about) <= 280),
  phone text check (phone ~ '^\+?[0-9]{7,15}$'),
  address text check (length(address) <= 200),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, seller_id)
);

-- ---------------------------------------------------------------------------
-- categories: the tabs on the store page
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  seller_id uuid not null,
  name text not null check (length(trim(name)) between 1 and 40),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (id, seller_id),
  unique (store_id, name),
  foreign key (store_id, seller_id) references public.stores (id, seller_id) on delete cascade
);

-- ---------------------------------------------------------------------------
-- products: what the store sells
-- ---------------------------------------------------------------------------

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  seller_id uuid not null,
  category_id uuid,
  name text not null check (length(trim(name)) between 1 and 100),
  description text check (length(description) <= 1000),
  price_kobo bigint not null check (price_kobo >= 0),
  photos text[] not null default '{}' check (cardinality(photos) <= 8),
  -- Stock for products without variants. When a product has variants,
  -- each variant carries its own stock and this value is ignored.
  stock integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  -- Hide instead of delete once a product has orders, so old orders stay correct.
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, seller_id),
  foreign key (store_id, seller_id) references public.stores (id, seller_id) on delete cascade,
  -- If the category is deleted, the product just loses its category.
  foreign key (category_id, seller_id) references public.categories (id, seller_id) on delete set null (category_id)
);

-- ---------------------------------------------------------------------------
-- variants: size or colour options, each with its own stock
-- ---------------------------------------------------------------------------

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null,
  seller_id uuid not null,
  label text not null check (length(trim(label)) between 1 and 40),
  stock integer not null default 0 check (stock >= 0),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (id, seller_id),
  unique (product_id, label),
  foreign key (product_id, seller_id) references public.products (id, seller_id) on delete cascade
);

-- ---------------------------------------------------------------------------
-- customers: people who ordered or subscribed from the store footer
-- ---------------------------------------------------------------------------

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers (id) on delete cascade,
  name text check (length(name) <= 80),
  phone text check (phone ~ '^\+?[0-9]{7,15}$'),
  email text check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now(),
  unique (id, seller_id),
  check (phone is not null or email is not null)
);

create unique index customers_seller_phone_key on public.customers (seller_id, phone) where phone is not null;
create unique index customers_seller_email_key on public.customers (seller_id, lower(email)) where email is not null;

-- ---------------------------------------------------------------------------
-- orders: one sale, from a link, the store or POS
-- ---------------------------------------------------------------------------

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null,
  store_id uuid not null,
  customer_id uuid,
  token text not null unique default public.new_order_token(),
  state public.order_state not null default 'unpaid',
  source public.order_source not null,
  buyer_name text not null check (length(trim(buyer_name)) between 1 and 80),
  buyer_phone text not null check (buyer_phone ~ '^\+?[0-9]{7,15}$'),
  subtotal_kobo bigint not null check (subtotal_kobo >= 0),
  delivery_fee_kobo bigint not null default 0 check (delivery_fee_kobo >= 0),
  total_kobo bigint not null check (total_kobo = subtotal_kobo + delivery_fee_kobo),
  -- Reserved stock is released if the order is still unpaid at this time.
  expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, seller_id),
  foreign key (store_id, seller_id) references public.stores (id, seller_id) on delete cascade,
  foreign key (customer_id, seller_id) references public.customers (id, seller_id) on delete set null (customer_id),
  check (state <> 'paid' or paid_at is not null)
);

-- ---------------------------------------------------------------------------
-- order_items: what was bought, at the price at the time of sale
-- ---------------------------------------------------------------------------

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  seller_id uuid not null,
  product_id uuid,
  variant_id uuid,
  -- Snapshots, so an order still reads right if the product changes later.
  product_name text not null,
  variant_label text,
  unit_price_kobo bigint not null check (unit_price_kobo >= 0),
  quantity integer not null check (quantity between 1 and 999),
  created_at timestamptz not null default now(),
  foreign key (order_id, seller_id) references public.orders (id, seller_id) on delete cascade,
  foreign key (product_id, seller_id) references public.products (id, seller_id) on delete set null (product_id),
  foreign key (variant_id, seller_id) references public.variants (id, seller_id) on delete set null (variant_id)
);

-- ---------------------------------------------------------------------------
-- payments: each provider payment attempt
-- ---------------------------------------------------------------------------

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  seller_id uuid not null,
  provider text not null default 'paystack',
  reference text not null unique,
  amount_kobo bigint not null check (amount_kobo >= 0),
  state public.payment_state not null default 'pending',
  -- Unique: a repeated provider notification can never be processed twice.
  notification_id text unique,
  raw_event jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (order_id, seller_id) references public.orders (id, seller_id) on delete cascade
);

-- ---------------------------------------------------------------------------
-- payout_accounts: where the seller is paid
-- ---------------------------------------------------------------------------

create table public.payout_accounts (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null unique references public.sellers (id) on delete cascade,
  bank_code text not null,
  bank_name text not null,
  account_number text not null check (account_number ~ '^[0-9]{10}$'),
  -- The name the provider returns, shown back to the seller to confirm.
  account_name text,
  confirmed boolean not null default false,
  provider_subaccount_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes on foreign keys and common lookups
-- ---------------------------------------------------------------------------

create index categories_store_id_idx on public.categories (store_id, position);
create index products_store_id_idx on public.products (store_id) where not hidden;
create index products_category_id_idx on public.products (category_id);
create index products_seller_id_idx on public.products (seller_id);
create index variants_product_id_idx on public.variants (product_id, position);
create index orders_seller_state_idx on public.orders (seller_id, state, created_at desc);
create index orders_store_id_idx on public.orders (store_id);
create index orders_customer_id_idx on public.orders (customer_id);
create index orders_unpaid_expiry_idx on public.orders (expires_at) where state = 'unpaid';
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
create index order_items_variant_id_idx on public.order_items (variant_id);
create index payments_order_id_idx on public.payments (order_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

create trigger sellers_updated_at before update on public.sellers
  for each row execute function public.set_updated_at();
create trigger stores_updated_at before update on public.stores
  for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();
create trigger payout_accounts_updated_at before update on public.payout_accounts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row-level security: on for every table
-- ---------------------------------------------------------------------------

alter table public.sellers enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.payout_accounts enable row level security;

-- sellers: each seller reads, creates and edits only her own row.
create policy "sellers: own row read" on public.sellers for select
  to authenticated using ((select auth.uid()) = id);
create policy "sellers: own row insert" on public.sellers for insert
  to authenticated with check ((select auth.uid()) = id);
create policy "sellers: own row update" on public.sellers for update
  to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- stores: owner has full control; everyone can read published stores.
create policy "stores: owner read" on public.stores for select
  to authenticated using ((select auth.uid()) = seller_id);
create policy "stores: owner insert" on public.stores for insert
  to authenticated with check ((select auth.uid()) = seller_id);
create policy "stores: owner update" on public.stores for update
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "stores: owner delete" on public.stores for delete
  to authenticated using ((select auth.uid()) = seller_id);
create policy "stores: public read published" on public.stores for select
  to anon, authenticated using (published);

-- categories, products, variants: owner has full control; everyone can read
-- them when the store is published (and, for products, not hidden).
create policy "categories: owner all" on public.categories for all
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "categories: public read" on public.categories for select
  to anon, authenticated using (
    exists (select 1 from public.stores s where s.id = store_id and s.published)
  );

create policy "products: owner all" on public.products for all
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "products: public read" on public.products for select
  to anon, authenticated using (
    not hidden
    and exists (select 1 from public.stores s where s.id = store_id and s.published)
  );

create policy "variants: owner all" on public.variants for all
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "variants: public read" on public.variants for select
  to anon, authenticated using (
    exists (
      select 1 from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id and not p.hidden and s.published
    )
  );

-- customers: owner reads and manages her list. Footer sign-ups from the
-- public store go through the server, not directly.
create policy "customers: owner all" on public.customers for all
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);

-- orders, order_items, payments, payout_accounts: owner reads only.
-- All writes go through the server (secret key), so totals, stock and
-- payment state can never be set from a browser.
create policy "orders: owner read" on public.orders for select
  to authenticated using ((select auth.uid()) = seller_id);
create policy "order_items: owner read" on public.order_items for select
  to authenticated using ((select auth.uid()) = seller_id);
create policy "payments: owner read" on public.payments for select
  to authenticated using ((select auth.uid()) = seller_id);
create policy "payout_accounts: owner read" on public.payout_accounts for select
  to authenticated using ((select auth.uid()) = seller_id);

-- ---------------------------------------------------------------------------
-- Data API grants (tables are not exposed by default)
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.stores, public.categories, public.products, public.variants to anon;

grant select, insert, update on public.sellers to authenticated;
grant select, insert, update, delete on public.stores, public.categories, public.products, public.variants, public.customers to authenticated;
grant select on public.orders, public.order_items, public.payments, public.payout_accounts to authenticated;

grant usage on type public.order_state, public.order_source, public.payment_state, public.store_theme to anon, authenticated;

-- The server uses the secret key (service_role), which bypasses RLS.
grant all on all tables in schema public to service_role;

-- Helper functions are internal; do not expose them as RPC endpoints.
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.new_order_token() from public, anon, authenticated;
-- The server creates orders, and the token default runs as the inserting role.
grant execute on function public.new_order_token() to service_role;

-- ---------------------------------------------------------------------------
-- Storage: one bucket for logos, cover photos and product photos
-- ---------------------------------------------------------------------------
-- Files live under "<seller id>/...". Public read (store pages show them),
-- but a seller can only write inside her own folder. Size and type limits
-- are enforced by the bucket.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "media: owner read" on storage.objects for select
  to authenticated using (
    bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "media: owner insert" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "media: owner update" on storage.objects for update
  to authenticated using (
    bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text
  ) with check (
    bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "media: owner delete" on storage.objects for delete
  to authenticated using (
    bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
