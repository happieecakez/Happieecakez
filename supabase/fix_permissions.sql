-- ==============================================================================
-- HAPPIEE-CAKEZ — COMPLETE PERMISSIONS & RLS FIX MIGRATION
-- Run this in your Supabase SQL Editor: https://app.supabase.com
-- ==============================================================================
-- Resolves error: 42501 permission denied for table [table_name]
-- (offers, offer_products, products, categories, enquiries, media, etc.)
-- Ensures service_role has full SELECT, INSERT, UPDATE, DELETE privileges.
-- Ensures anon/authenticated have SELECT on public tables and INSERT on enquiries/analytics.
-- ==============================================================================

-- 1. Schema Usage Grants
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- 2. Bulk Grants on Schema Public
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- 3. Explicit Table-Level Grants (Guarantees ALL CRUD privileges for every table)
GRANT ALL ON TABLE public.categories TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.products TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.offers TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.offer_products TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.enquiries TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.media TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.homepage_settings TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.site_settings TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.audit_logs TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.analytics_events TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.customization_styles TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.customization_flavours TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.customization_toppings TO postgres, anon, authenticated, service_role;

-- 4. Set Default Privileges for Future Objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- 5. Row Level Security (RLS) Activation
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_styles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_flavours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_toppings ENABLE ROW LEVEL SECURITY;

-- 6. Service Role Full Access Policies (Admin Operations)
DROP POLICY IF EXISTS "Allow service role all categories" ON public.categories;
CREATE POLICY "Allow service role all categories" ON public.categories FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all products" ON public.products;
CREATE POLICY "Allow service role all products" ON public.products FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all offers" ON public.offers;
CREATE POLICY "Allow service role all offers" ON public.offers FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all offer products" ON public.offer_products;
CREATE POLICY "Allow service role all offer products" ON public.offer_products FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all enquiries" ON public.enquiries;
CREATE POLICY "Allow service role all enquiries" ON public.enquiries FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all media" ON public.media;
CREATE POLICY "Allow service role all media" ON public.media FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all homepage settings" ON public.homepage_settings;
CREATE POLICY "Allow service role all homepage settings" ON public.homepage_settings FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all site settings" ON public.site_settings;
CREATE POLICY "Allow service role all site settings" ON public.site_settings FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all audit_logs" ON public.audit_logs;
CREATE POLICY "Allow service role all audit_logs" ON public.audit_logs FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all analytics_events" ON public.analytics_events;
CREATE POLICY "Allow service role all analytics_events" ON public.analytics_events FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all styles" ON public.customization_styles;
CREATE POLICY "Allow service role all styles" ON public.customization_styles FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all flavours" ON public.customization_flavours;
CREATE POLICY "Allow service role all flavours" ON public.customization_flavours FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role all toppings" ON public.customization_toppings;
CREATE POLICY "Allow service role all toppings" ON public.customization_toppings FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 7. Public Storefront Policies (Read-only active rows, Insert-only enquiries/analytics)
DROP POLICY IF EXISTS "Allow public read for active categories" ON public.categories;
CREATE POLICY "Allow public read for active categories" ON public.categories FOR SELECT TO anon, authenticated USING (active = true);

DROP POLICY IF EXISTS "Allow public read for active products" ON public.products;
CREATE POLICY "Allow public read for active products" ON public.products FOR SELECT TO anon, authenticated USING (active = true);

DROP POLICY IF EXISTS "Allow public read for active offers" ON public.offers;
CREATE POLICY "Allow public read for active offers" ON public.offers FOR SELECT TO anon, authenticated
  USING (active = true AND (start_at IS NULL OR start_at <= NOW()) AND (end_at IS NULL OR end_at >= NOW()));

DROP POLICY IF EXISTS "Allow public read for offer products" ON public.offer_products;
CREATE POLICY "Allow public read for offer products" ON public.offer_products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow public read for media" ON public.media;
CREATE POLICY "Allow public read for media" ON public.media FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow public read for homepage settings" ON public.homepage_settings;
CREATE POLICY "Allow public read for homepage settings" ON public.homepage_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow public read for site settings" ON public.site_settings;
CREATE POLICY "Allow public read for site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow public select active styles" ON public.customization_styles;
CREATE POLICY "Allow public select active styles" ON public.customization_styles FOR SELECT TO anon, authenticated USING (active = true);

DROP POLICY IF EXISTS "Allow public select active flavours" ON public.customization_flavours;
CREATE POLICY "Allow public select active flavours" ON public.customization_flavours FOR SELECT TO anon, authenticated USING (active = true);

DROP POLICY IF EXISTS "Allow public select active toppings" ON public.customization_toppings;
CREATE POLICY "Allow public select active toppings" ON public.customization_toppings FOR SELECT TO anon, authenticated USING (active = true);

DROP POLICY IF EXISTS "Allow anonymous insert for enquiries" ON public.enquiries;
CREATE POLICY "Allow anonymous insert for enquiries" ON public.enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert analytics_events" ON public.analytics_events;
CREATE POLICY "Allow public insert analytics_events" ON public.analytics_events FOR INSERT TO anon, authenticated WITH CHECK (true);

-- 8. Storage Setup (Safe & Idempotent)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'happiee-media',
  'happiee-media',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'happiee-media');

DROP POLICY IF EXISTS "Service Role Access" ON storage.objects;
CREATE POLICY "Service Role Access" ON storage.objects FOR ALL TO service_role USING (bucket_id = 'happiee-media') WITH CHECK (bucket_id = 'happiee-media');

-- 9. Refresh PostgREST Schema Cache
NOTIFY pgrst, 'reload schema';
