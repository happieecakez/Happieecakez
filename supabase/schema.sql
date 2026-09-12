-- ==============================================================================
-- Happiee-Cakez Supabase Schema: Complete Migration
-- Phase 5 & Phase 6 (Enquiries, Categories, Products)
-- ==============================================================================

-- 1. Categories Table
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text,
  active boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Products Table
create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  slug text not null unique,
  description text not null,
  short_description text,
  category_id text references public.categories(id) on delete set null,
  image text not null,
  gallery text[] default '{}',
  price numeric(10, 2),
  price_label text default 'Price on enquiry',
  weights text[] default '{}',
  flavours text[] default '{}',
  eggless_available boolean not null default true,
  customizable boolean not null default false,
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enquiries Table
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  customer_name text,
  phone text,
  email text,
  enquiry_type text not null check (enquiry_type in ('product', 'custom', 'general', 'bulk', 'offer')),
  product_id text,
  product_name text,
  customization_data jsonb,
  message text not null,
  preferred_date text,
  source_page text not null default 'website',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  status text not null default 'new' check (status in ('new', 'contacted', 'interested', 'confirmed', 'completed', 'cancelled')),
  admin_notes text
);

-- 4. Performance Indexes
create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_active on public.products (active);
create index if not exists idx_products_featured on public.products (featured);
create index if not exists idx_categories_slug on public.categories (slug);
create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status);
create index if not exists idx_enquiries_type on public.enquiries (enquiry_type);

-- 5. Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.enquiries enable row level security;

-- Public read access for active categories and products
drop policy if exists "Allow public read for active categories" on public.categories;
create policy "Allow public read for active categories"
  on public.categories for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Allow public read for active products" on public.products;
create policy "Allow public read for active products"
  on public.products for select
  to anon, authenticated
  using (active = true);

-- Public can insert new enquiries
drop policy if exists "Allow anonymous insert for enquiries" on public.enquiries;
create policy "Allow anonymous insert for enquiries"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

-- Restrict read/write to service role (Admin Panel)
drop policy if exists "Allow service role all categories" on public.categories;
create policy "Allow service role all categories"
  on public.categories for all
  to service_role
  using (true);

drop policy if exists "Allow service role all products" on public.products;
create policy "Allow service role all products"
  on public.products for all
  to service_role
  using (true);

drop policy if exists "Allow service role all enquiries" on public.enquiries;
create policy "Allow service role all enquiries"
  on public.enquiries for all
  to service_role
  using (true);

-- 6. Offers Table (Phase 7)
create table if not exists public.offers (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  slug text not null unique,
  short_description text,
  description text not null,
  offer_type text not null check (offer_type in ('percentage', 'fixed', 'special_price', 'combo', 'enquiry_only')),
  discount_type text check (discount_type in ('percentage', 'fixed', 'none')),
  discount_value numeric(10, 2),
  banner_image text,
  start_at timestamp with time zone,
  end_at timestamp with time zone,
  active boolean not null default true,
  featured boolean not null default false,
  sort_order integer not null default 1,
  applies_to_all boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Offer Products Junction Table (Phase 7)
create table if not exists public.offer_products (
  offer_id text not null references public.offers(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  primary key (offer_id, product_id)
);

-- Offers Performance Indexes
create index if not exists idx_offers_slug on public.offers (slug);
create index if not exists idx_offers_active on public.offers (active);
create index if not exists idx_offers_featured on public.offers (featured);
create index if not exists idx_offers_start_at on public.offers (start_at);
create index if not exists idx_offers_end_at on public.offers (end_at);
create index if not exists idx_offer_products_offer_id on public.offer_products (offer_id);
create index if not exists idx_offer_products_product_id on public.offer_products (product_id);

-- Alter enquiries for offer context tracking
alter table public.enquiries add column if not exists offer_id text;
alter table public.enquiries add column if not exists offer_name text;

-- Offers RLS
alter table public.offers enable row level security;
alter table public.offer_products enable row level security;

-- Public can read active offers within time window
drop policy if exists "Allow public read for active offers" on public.offers;
create policy "Allow public read for active offers"
  on public.offers for select
  to anon, authenticated
  using (
    active = true and
    (start_at is null or start_at <= now()) and
    (end_at is null or end_at >= now())
  );

drop policy if exists "Allow public read for offer products" on public.offer_products;
create policy "Allow public read for offer products"
  on public.offer_products for select
  to anon, authenticated
  using (true);

-- Service role full access for Admin
drop policy if exists "Allow service role all offers" on public.offers;
create policy "Allow service role all offers"
  on public.offers for all
  to service_role
  using (true);

drop policy if exists "Allow service role all offer products" on public.offer_products;
create policy "Allow service role all offer products"
  on public.offer_products for all
  to service_role
  using (true);

-- 8. Media Table (Phase 8)
create table if not exists public.media (
  id text primary key default gen_random_uuid()::text,
  file_name text not null,
  storage_path text not null,
  public_url text not null,
  alt_text text not null default '',
  title text not null default '',
  category text not null default 'other' check (category in ('logo', 'hero', 'product', 'offer', 'instagram', 'homepage', 'about', 'other')),
  file_size integer not null default 0,
  mime_type text not null default 'image/jpeg',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_media_category on public.media (category);
create index if not exists idx_media_created_at on public.media (created_at desc);

-- 9. Homepage Settings Table (Phase 8)
create table if not exists public.homepage_settings (
  id text primary key default 'current',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. Site Settings Table (Phase 8)
create table if not exists public.site_settings (
  id text primary key default 'current',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Media and Settings RLS
alter table public.media enable row level security;
alter table public.homepage_settings enable row level security;
alter table public.site_settings enable row level security;

-- Public can read media assets and public settings
drop policy if exists "Allow public read for media" on public.media;
create policy "Allow public read for media"
  on public.media for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public read for homepage settings" on public.homepage_settings;
create policy "Allow public read for homepage settings"
  on public.homepage_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public read for site settings" on public.site_settings;
create policy "Allow public read for site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

-- Service role full access for Admin
drop policy if exists "Allow service role all media" on public.media;
create policy "Allow service role all media"
  on public.media for all
  to service_role
  using (true);

drop policy if exists "Allow service role all homepage settings" on public.homepage_settings;
create policy "Allow service role all homepage settings"
  on public.homepage_settings for all
  to service_role
  using (true);

drop policy if exists "Allow service role all site settings" on public.site_settings;
create policy "Allow service role all site settings"
  on public.site_settings for all
  to service_role
  using (true);

-- ==============================================================================
-- 11. Phase 9: Technical SEO & Metadata Migration
-- ==============================================================================

-- Products SEO columns
alter table public.products add column if not exists seo_title text;
alter table public.products add column if not exists seo_description text;
alter table public.products add column if not exists seo_keywords text;
alter table public.products add column if not exists og_title text;
alter table public.products add column if not exists og_description text;
alter table public.products add column if not exists og_image text;
alter table public.products add column if not exists canonical_url text;
alter table public.products add column if not exists noindex boolean not null default false;

-- Offers SEO columns
alter table public.offers add column if not exists seo_title text;
alter table public.offers add column if not exists seo_description text;
alter table public.offers add column if not exists og_title text;
alter table public.offers add column if not exists og_description text;
alter table public.offers add column if not exists og_image text;
alter table public.offers add column if not exists canonical_url text;
alter table public.offers add column if not exists noindex boolean not null default false;

-- ==============================================================================
-- 12. Phase 10: Security, Admin Protection & Production Hardening
-- ==============================================================================

-- 12.1 Audit Logs Table
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  resource_type text not null,
  resource_id text,
  details jsonb,
  actor text not null default 'admin',
  ip text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_audit_logs_action on public.audit_logs (action);
create index if not exists idx_audit_logs_resource on public.audit_logs (resource_type, resource_id);
create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);

-- 12.2 Row Level Security (RLS) Hardening

-- Enable RLS on audit_logs
alter table public.audit_logs enable row level security;

-- Public cannot read or write audit logs directly
drop policy if exists "Deny public all audit_logs" on public.audit_logs;
create policy "Deny public all audit_logs"
  on public.audit_logs for all
  to anon
  using (false);

-- Service role has full access to audit logs
drop policy if exists "Allow service role all audit_logs" on public.audit_logs;
create policy "Allow service role all audit_logs"
  on public.audit_logs for all
  to service_role
  using (true);

-- Explicitly enforce enquiries privacy:
-- Anonymous users can ONLY insert new enquiries with valid check
-- Anonymous users CANNOT SELECT, UPDATE, or DELETE any enquiries
drop policy if exists "Deny public select enquiries" on public.enquiries;
create policy "Deny public select enquiries"
  on public.enquiries for select
  to anon
  using (false);

drop policy if exists "Deny public update enquiries" on public.enquiries;
create policy "Deny public update enquiries"
  on public.enquiries for update
  to anon
  using (false);

drop policy if exists "Deny public delete enquiries" on public.enquiries;
create policy "Deny public delete enquiries"
  on public.enquiries for delete
  to anon
  using (false);

-- ==============================================================================
-- 13. Phase 13: Analytics Events Table & Indexes
-- ==============================================================================

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  product_id text,
  offer_id text,
  page text not null default '/',
  source text,
  metadata_safe jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Performance Indexes for Analytics & Enquiries
create index if not exists idx_analytics_event_name on public.analytics_events (event_name);
create index if not exists idx_analytics_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_product_id on public.analytics_events (product_id);
create index if not exists idx_analytics_offer_id on public.analytics_events (offer_id);
create index if not exists idx_enquiries_product_id on public.enquiries (product_id);
create index if not exists idx_enquiries_preferred_date on public.enquiries (preferred_date);

-- Enable RLS on analytics_events
alter table public.analytics_events enable row level security;

-- Public can insert valid events
drop policy if exists "Allow public insert analytics_events" on public.analytics_events;
create policy "Allow public insert analytics_events"
  on public.analytics_events for insert
  to anon, authenticated
  with check (true);

-- Public CANNOT read analytics events
drop policy if exists "Deny public select analytics_events" on public.analytics_events;
create policy "Deny public select analytics_events"
  on public.analytics_events for select
  to anon
  using (false);

-- Service role has full access
drop policy if exists "Allow service role all analytics_events" on public.analytics_events;
create policy "Allow service role all analytics_events"
  on public.analytics_events for all
  to service_role
  using (true);

-- ==============================================================================
-- 14. Phase 14: Visual Customization Tables & Indexes
-- ==============================================================================

create table if not exists public.customization_styles (
  id text primary key,
  name text not null,
  tagline text,
  description text not null,
  image text not null,
  base_preview_image text,
  aspect_ratio text default '1:1',
  supported_weights text[] default '{}',
  supports_eggless boolean not null default true,
  supports_letters boolean not null default false,
  supports_numbers boolean not null default false,
  supports_multiple_flavours boolean not null default false,
  supports_quantity boolean not null default false,
  min_quantity integer,
  sort_order integer not null default 1,
  active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.customization_flavours (
  id text primary key,
  name text not null,
  description text not null,
  tasting_notes text[] default '{}',
  image text not null,
  preview_layer_url text,
  color_hint text,
  recommended_topping_ids text[] default '{}',
  is_custom boolean not null default false,
  sort_order integer not null default 1,
  active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.customization_toppings (
  id text primary key,
  name text not null,
  slug text not null,
  description text not null,
  category text not null check (category in ('nuts', 'crunch', 'drizzle', 'spread', 'decoration')),
  image text not null,
  preview_layer_url text,
  compatible_styles text[] default '{}',
  recommended_flavour_ids text[] default '{}',
  price_adjustment numeric(10, 2),
  sort_order integer not null default 1,
  active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_customization_flavours_active on public.customization_flavours (active);
create index if not exists idx_customization_toppings_active on public.customization_toppings (active);
create index if not exists idx_customization_toppings_category on public.customization_toppings (category);

-- Enable RLS
alter table public.customization_styles enable row level security;
alter table public.customization_flavours enable row level security;
alter table public.customization_toppings enable row level security;

-- Public can read active options
drop policy if exists "Allow public select active styles" on public.customization_styles;
create policy "Allow public select active styles" on public.customization_styles for select using (active = true);

drop policy if exists "Allow public select active flavours" on public.customization_flavours;
create policy "Allow public select active flavours" on public.customization_flavours for select using (active = true);

drop policy if exists "Allow public select active toppings" on public.customization_toppings;
create policy "Allow public select active toppings" on public.customization_toppings for select using (active = true);

-- Service role has full access
drop policy if exists "Allow service role all styles" on public.customization_styles;
create policy "Allow service role all styles" on public.customization_styles for all to service_role using (true);

drop policy if exists "Allow service role all flavours" on public.customization_flavours;
create policy "Allow service role all flavours" on public.customization_flavours for all to service_role using (true);

drop policy if exists "Allow service role all toppings" on public.customization_toppings;
create policy "Allow service role all toppings" on public.customization_toppings for all to service_role using (true);




-- ==============================================================================
-- 6. Table & Sequence Grants for PostgREST & Supabase Roles
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;
