-- ==============================================================================
-- HAPPIEE-CAKEZ — ALL-IN-ONE SUPABASE SCHEMA & FUNCTIONS MIGRATION
-- "YOUR DAILY DOSE OF HAPPINESS"
-- Primary Conversion: WhatsApp Direct (+91 91500 45343)
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Dashboard: https://app.supabase.com
-- 2. Select your Project -> Click "SQL Editor" on the left navigation bar.
-- 3. Click "+ New query", paste this entire file, and click "Run".
-- 4. Safe & Idempotent: Uses 'IF NOT EXISTS' and 'ON CONFLICT DO NOTHING'.
-- ==============================================================================

-- ==============================================================================
-- 0. EXTENSIONS & UTILITY FUNCTIONS
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Function: Automatically update updated_at timestamp on row mutation
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 1. CATEGORIES TABLE
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 2. PRODUCTS TABLE
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description TEXT,
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  image TEXT NOT NULL,
  gallery TEXT[] DEFAULT '{}',
  price NUMERIC(10, 2),
  price_label TEXT DEFAULT 'Price on enquiry',
  weights TEXT[] DEFAULT '{}',
  flavours TEXT[] DEFAULT '{}',
  eggless_available BOOLEAN NOT NULL DEFAULT true,
  customizable BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 1,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image TEXT,
  canonical_url TEXT,
  noindex BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

DROP TRIGGER IF EXISTS trigger_products_updated_at ON public.products;
CREATE TRIGGER trigger_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ==============================================================================
-- 3. ENQUIRIES TABLE (WHATSAPP CONVERSIONS & PIPELINE CRM)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  customer_name TEXT,
  phone TEXT,
  email TEXT,
  enquiry_type TEXT NOT NULL CHECK (enquiry_type IN ('product', 'custom', 'general', 'bulk', 'offer')),
  product_id TEXT,
  product_name TEXT,
  offer_id TEXT,
  offer_name TEXT,
  customization_data JSONB,
  message TEXT NOT NULL,
  preferred_date TEXT,
  source_page TEXT NOT NULL DEFAULT 'website',
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'interested', 'confirmed', 'completed', 'cancelled')),
  admin_notes TEXT
);

-- ==============================================================================
-- 4. OFFERS & PROMOTIONS ENGINE
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.offers (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT,
  description TEXT NOT NULL,
  offer_type TEXT NOT NULL CHECK (offer_type IN ('percentage', 'fixed', 'special_price', 'combo', 'enquiry_only')),
  discount_type TEXT CHECK (discount_type IN ('percentage', 'fixed', 'none')),
  discount_value NUMERIC(10, 2),
  banner_image TEXT,
  start_at TIMESTAMP WITH TIME ZONE,
  end_at TIMESTAMP WITH TIME ZONE,
  active BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 1,
  applies_to_all BOOLEAN NOT NULL DEFAULT false,
  seo_title TEXT,
  seo_description TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image TEXT,
  canonical_url TEXT,
  noindex BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

DROP TRIGGER IF EXISTS trigger_offers_updated_at ON public.offers;
CREATE TRIGGER trigger_offers_updated_at
  BEFORE UPDATE ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.offer_products (
  offer_id TEXT NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  PRIMARY KEY (offer_id, product_id)
);

-- ==============================================================================
-- 5. MEDIA LIBRARY
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.media (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'other' CHECK (category IN ('logo', 'hero', 'product', 'offer', 'instagram', 'homepage', 'about', 'other')),
  file_size INTEGER NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

DROP TRIGGER IF EXISTS trigger_media_updated_at ON public.media;
CREATE TRIGGER trigger_media_updated_at
  BEFORE UPDATE ON public.media
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ==============================================================================
-- 6. HOMEPAGE CMS & GLOBAL SITE SETTINGS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.homepage_settings (
  id TEXT PRIMARY KEY DEFAULT 'current',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'current',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 7. AUDIT LOGS (ADMIN ACTIVITY MONITORING)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  details JSONB,
  actor TEXT NOT NULL DEFAULT 'admin',
  ip TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 8. ANALYTICS EVENTS (FIRST-PARTY TRACKING)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  product_id TEXT,
  offer_id TEXT,
  page TEXT NOT NULL DEFAULT '/',
  source TEXT,
  metadata_safe JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 9. VISUAL CUSTOMIZATION TABLES (STYLES, FLAVOURS, TOPPINGS)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.customization_styles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  base_preview_image TEXT,
  aspect_ratio TEXT DEFAULT '1:1',
  supported_weights TEXT[] DEFAULT '{}',
  supports_eggless BOOLEAN NOT NULL DEFAULT true,
  supports_letters BOOLEAN NOT NULL DEFAULT false,
  supports_numbers BOOLEAN NOT NULL DEFAULT false,
  supports_multiple_flavours BOOLEAN NOT NULL DEFAULT false,
  supports_quantity BOOLEAN NOT NULL DEFAULT false,
  min_quantity INTEGER,
  sort_order INTEGER NOT NULL DEFAULT 1,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.customization_flavours (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  tasting_notes TEXT[] DEFAULT '{}',
  image TEXT NOT NULL,
  preview_layer_url TEXT,
  color_hint TEXT,
  recommended_topping_ids TEXT[] DEFAULT '{}',
  is_custom BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 1,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.customization_toppings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('nuts', 'crunch', 'drizzle', 'spread', 'decoration')),
  image TEXT NOT NULL,
  preview_layer_url TEXT,
  compatible_styles TEXT[] DEFAULT '{}',
  recommended_flavour_ids TEXT[] DEFAULT '{}',
  price_adjustment NUMERIC(10, 2),
  sort_order INTEGER NOT NULL DEFAULT 1,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 10. PERFORMANCE INDEXES
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products (slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products (active);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products (featured);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories (slug);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries (status);
CREATE INDEX IF NOT EXISTS idx_enquiries_type ON public.enquiries (enquiry_type);
CREATE INDEX IF NOT EXISTS idx_enquiries_product_id ON public.enquiries (product_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_preferred_date ON public.enquiries (preferred_date);

CREATE INDEX IF NOT EXISTS idx_offers_slug ON public.offers (slug);
CREATE INDEX IF NOT EXISTS idx_offers_active ON public.offers (active);
CREATE INDEX IF NOT EXISTS idx_offers_featured ON public.offers (featured);
CREATE INDEX IF NOT EXISTS idx_offers_start_at ON public.offers (start_at);
CREATE INDEX IF NOT EXISTS idx_offers_end_at ON public.offers (end_at);
CREATE INDEX IF NOT EXISTS idx_offer_products_offer_id ON public.offer_products (offer_id);
CREATE INDEX IF NOT EXISTS idx_offer_products_product_id ON public.offer_products (product_id);

CREATE INDEX IF NOT EXISTS idx_media_category ON public.media (category);
CREATE INDEX IF NOT EXISTS idx_media_created_at ON public.media (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs (action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON public.audit_logs (resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_event_name ON public.analytics_events (event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_product_id ON public.analytics_events (product_id);
CREATE INDEX IF NOT EXISTS idx_analytics_offer_id ON public.analytics_events (offer_id);

CREATE INDEX IF NOT EXISTS idx_customization_flavours_active ON public.customization_flavours (active);
CREATE INDEX IF NOT EXISTS idx_customization_toppings_active ON public.customization_toppings (active);
CREATE INDEX IF NOT EXISTS idx_customization_toppings_category ON public.customization_toppings (category);

-- ==============================================================================
-- 11. ROW LEVEL SECURITY (RLS) HARDENING
-- ==============================================================================

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_styles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_flavours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_toppings ENABLE ROW LEVEL SECURITY;

-- 11.1 Public Read Policies (Storefront)
DROP POLICY IF EXISTS "Allow public read for active categories" ON public.categories;
CREATE POLICY "Allow public read for active categories"
  ON public.categories FOR SELECT TO anon, authenticated
  USING (active = true);

DROP POLICY IF EXISTS "Allow public read for active products" ON public.products;
CREATE POLICY "Allow public read for active products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (active = true);

DROP POLICY IF EXISTS "Allow public read for active offers" ON public.offers;
CREATE POLICY "Allow public read for active offers"
  ON public.offers FOR SELECT TO anon, authenticated
  USING (
    active = true AND
    (start_at IS NULL OR start_at <= NOW()) AND
    (end_at IS NULL OR end_at >= NOW())
  );

DROP POLICY IF EXISTS "Allow public read for offer products" ON public.offer_products;
CREATE POLICY "Allow public read for offer products"
  ON public.offer_products FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public read for media" ON public.media;
CREATE POLICY "Allow public read for media"
  ON public.media FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public read for homepage settings" ON public.homepage_settings;
CREATE POLICY "Allow public read for homepage settings"
  ON public.homepage_settings FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public read for site settings" ON public.site_settings;
CREATE POLICY "Allow public read for site settings"
  ON public.site_settings FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public select active styles" ON public.customization_styles;
CREATE POLICY "Allow public select active styles"
  ON public.customization_styles FOR SELECT TO anon, authenticated
  USING (active = true);

DROP POLICY IF EXISTS "Allow public select active flavours" ON public.customization_flavours;
CREATE POLICY "Allow public select active flavours"
  ON public.customization_flavours FOR SELECT TO anon, authenticated
  USING (active = true);

DROP POLICY IF EXISTS "Allow public select active toppings" ON public.customization_toppings;
CREATE POLICY "Allow public select active toppings"
  ON public.customization_toppings FOR SELECT TO anon, authenticated
  USING (active = true);

-- 11.2 Public Write Policies (Enquiries & First-Party Analytics Only)
DROP POLICY IF EXISTS "Allow anonymous insert for enquiries" ON public.enquiries;
CREATE POLICY "Allow anonymous insert for enquiries"
  ON public.enquiries FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public insert analytics_events" ON public.analytics_events;
CREATE POLICY "Allow public insert analytics_events"
  ON public.analytics_events FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- 11.3 Strict Privacy Protections (Block Public from Reading Private Records)
DROP POLICY IF EXISTS "Deny public select enquiries" ON public.enquiries;
CREATE POLICY "Deny public select enquiries"
  ON public.enquiries FOR SELECT TO anon USING (false);

DROP POLICY IF EXISTS "Deny public update enquiries" ON public.enquiries;
CREATE POLICY "Deny public update enquiries"
  ON public.enquiries FOR UPDATE TO anon USING (false);

DROP POLICY IF EXISTS "Deny public delete enquiries" ON public.enquiries;
CREATE POLICY "Deny public delete enquiries"
  ON public.enquiries FOR DELETE TO anon USING (false);

DROP POLICY IF EXISTS "Deny public all audit_logs" ON public.audit_logs;
CREATE POLICY "Deny public all audit_logs"
  ON public.audit_logs FOR ALL TO anon USING (false);

DROP POLICY IF EXISTS "Deny public select analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public select analytics_events"
  ON public.analytics_events FOR SELECT TO anon USING (false);

-- 11.4 Service Role Full Access (Admin Panel & Edge Handlers)
DROP POLICY IF EXISTS "Allow service role all categories" ON public.categories;
CREATE POLICY "Allow service role all categories" ON public.categories FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all products" ON public.products;
CREATE POLICY "Allow service role all products" ON public.products FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all enquiries" ON public.enquiries;
CREATE POLICY "Allow service role all enquiries" ON public.enquiries FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all offers" ON public.offers;
CREATE POLICY "Allow service role all offers" ON public.offers FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all offer products" ON public.offer_products;
CREATE POLICY "Allow service role all offer products" ON public.offer_products FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all media" ON public.media;
CREATE POLICY "Allow service role all media" ON public.media FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all homepage settings" ON public.homepage_settings;
CREATE POLICY "Allow service role all homepage settings" ON public.homepage_settings FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all site settings" ON public.site_settings;
CREATE POLICY "Allow service role all site settings" ON public.site_settings FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all audit_logs" ON public.audit_logs;
CREATE POLICY "Allow service role all audit_logs" ON public.audit_logs FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all analytics_events" ON public.analytics_events;
CREATE POLICY "Allow service role all analytics_events" ON public.analytics_events FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all styles" ON public.customization_styles;
CREATE POLICY "Allow service role all styles" ON public.customization_styles FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all flavours" ON public.customization_flavours;
CREATE POLICY "Allow service role all flavours" ON public.customization_flavours FOR ALL TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service role all toppings" ON public.customization_toppings;
CREATE POLICY "Allow service role all toppings" ON public.customization_toppings FOR ALL TO service_role USING (true);

-- ==============================================================================
-- 12. SEED DATA (AUTHENTIC BAKERY CATALOGUE & SETTINGS)
-- ==============================================================================

-- 12.1 Categories
INSERT INTO public.categories (id, slug, name, description, active, sort_order)
VALUES
  ('signature', 'signature', 'Signature Creations', 'Our bespoke artisanal masterpieces crafted for extraordinary moments.', true, 1),
  ('classic', 'classic', 'Classic Favourites', 'Time-honoured recipes baked with pure Belgian couverture chocolate.', true, 2),
  ('premium', 'premium', 'Premium Nut & Luxe', 'Decadent fudgy brownies loaded with roasted nuts and premium pralines.', true, 3),
  ('slab', 'slab', 'Celebration Slabs', 'Generous brownie slabs baked fresh for celebrations, parties, and gifts.', true, 4)
ON CONFLICT (id) DO NOTHING;

-- 12.2 Flagship Products
INSERT INTO public.products (
  id, name, slug, description, short_description, category_id, image, gallery,
  price, price_label, weights, flavours, eggless_available, customizable, featured, active, sort_order
)
VALUES
  (
    'chess-brownie',
    'Chess Brownie',
    'chess-brownie',
    'A show-stopping artisanal checkered brownie masterpiece alternating rich dark chocolate fudge and velvety cream layers. Baked in small batches for celebrations.',
    'Artisanal checkered dark and cream chocolate brownie.',
    'signature',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    ARRAY['https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    ARRAY['500g', '1kg', 'Celebration Slab'],
    ARRAY['Dark Chocolate Fudge', 'Classic Cocoa'],
    true,
    true,
    true,
    true,
    1
  ),
  (
    'brownie-bites-with-dip',
    'Brownie Bites with Dip (Mini)',
    'brownie-bites-with-dip',
    'Delightful bite-sized brownie cubes paired with our signature silky couverture chocolate ganache dip. The ultimate party and snacking indulgence.',
    'Bite-sized fudge brownie cubes with chocolate dip.',
    'signature',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    ARRAY['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    ARRAY['Box of 12', 'Box of 24'],
    ARRAY['Classic Fudge', 'Nutella Dip'],
    true,
    false,
    true,
    true,
    2
  ),
  (
    'classic-fudge-brownie',
    'Classic Fudge Brownie',
    'classic-fudge-brownie',
    'Our cornerstone creation: dense, ultra-fudgy, with a delicate crinkly top crust, baked with 55% pure Belgian dark chocolate.',
    'Ultra-fudgy Belgian chocolate classic brownie.',
    'classic',
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=800&q=80',
    ARRAY['https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    ARRAY['Box of 4', 'Box of 6', '500g', '1kg'],
    ARRAY['Classic Chocolate'],
    true,
    true,
    true,
    true,
    3
  ),
  (
    'nutella-brownie',
    'Nutella Brownie',
    'nutella-brownie',
    'Rich chocolate brownie with thick, luscious swirls of authentic roasted hazelnut Nutella spread throughout every bite.',
    'Fudge brownie swirled with rich Nutella hazelnut spread.',
    'premium',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80',
    ARRAY['https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    ARRAY['Box of 4', 'Box of 6', '500g', '1kg'],
    ARRAY['Nutella Hazelnut'],
    true,
    true,
    true,
    true,
    4
  ),
  (
    'biscoff-brownie',
    'Biscoff / Oreo Brownie',
    'biscoff-brownie',
    'Caramelised spiced Lotus Biscoff spread and crunchy biscuit crumbles baked atop a rich, buttery dark chocolate brownie base.',
    'Lotus Biscoff cookie butter brownie.',
    'premium',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80',
    ARRAY['https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    ARRAY['Box of 4', 'Box of 6', '500g'],
    ARRAY['Lotus Biscoff', 'Oreo Cookie Crunch'],
    true,
    true,
    true,
    true,
    5
  ),
  (
    'celebration-slab-brownie',
    'Celebration Slab Brownie',
    'celebration-slab-brownie',
    'A generous party slab brownie customizable with piped chocolate greetings, sprinkles, assorted toppings, and custom portioning for birthdays and gatherings.',
    'Customizable party slab brownie for events.',
    'slab',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    ARRAY['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    ARRAY['1kg', '1.5kg', '2kg'],
    ARRAY['Assorted', 'Double Chocolate', 'Walnut'],
    true,
    true,
    true,
    true,
    6
  )
ON CONFLICT (id) DO NOTHING;

-- 12.3 Initial Active Promotion
INSERT INTO public.offers (
  id, title, slug, short_description, description,
  offer_type, discount_type, discount_value, banner_image,
  active, featured, sort_order, applies_to_all
)
VALUES (
  'weekend-brownie-box',
  'Weekend Brownie Box',
  'weekend-brownie-box',
  'A little extra happiness for your weekend moments.',
  'Enjoy a special 10% discount on selected artisanal brownie boxes this weekend. Baked fresh in small batches for pickup and delivery.',
  'percentage',
  'percentage',
  10,
  'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=80',
  true,
  true,
  1,
  true
)
ON CONFLICT (id) DO NOTHING;

-- 12.4 Customization Styles
INSERT INTO public.customization_styles (
  id, name, tagline, description, image, base_preview_image, aspect_ratio,
  supported_weights, supports_eggless, supports_letters, supports_numbers,
  supports_multiple_flavours, supports_quantity, min_quantity, sort_order, active
)
VALUES
  (
    'classic-brownie',
    'Classic Square Brownie',
    'Timeless artisanal fudge square',
    'Generous thick square cut with a signature paper-thin crinkly crust and silky molten center.',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85',
    '1:1',
    ARRAY['weight-500g', 'weight-1kg', 'weight-1-5kg', 'weight-custom'],
    true, false, false, false, false, null, 1, true
  ),
  (
    'letter-brownie',
    'Letter Initial Brownie',
    'Hand-carved initials & custom words',
    'Spell out names or initials in rich chocolate brownie, adorned with piped swirls and toppings.',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85',
    '1:1',
    ARRAY['weight-500g', 'weight-1kg', 'weight-1-5kg', 'weight-custom'],
    true, true, false, false, false, null, 2, true
  ),
  (
    'number-brownie',
    'Milestone Number Brownie',
    'Carved celebration digits',
    'Celebrate milestone birthdays and anniversaries with carved brownie numerals lavishly decorated.',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85',
    '1:1',
    ARRAY['weight-500g', 'weight-1kg', 'weight-1-5kg', 'weight-2kg', 'weight-custom'],
    true, false, true, false, false, null, 3, true
  ),
  (
    'brownie-box',
    'Gourmet Brownie Box',
    'Luxury assorted sampler box',
    'Hand-selected gourmet square cuts arranged in our signature boutique parchment gift packaging.',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85',
    '4:3',
    ARRAY['box-6', 'box-12', 'box-16', 'weight-custom'],
    true, false, false, true, false, null, 4, true
  ),
  (
    'individual-brownies',
    'Individual Brownie Favors',
    'Single portions for events & favors',
    'Individually styled and wrapped mini celebration slabs, ideal for party returns and favor hampers.',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85',
    '1:1',
    ARRAY['indiv-6', 'indiv-12', 'indiv-24', 'indiv-50', 'weight-custom'],
    true, false, false, false, true, 6, 5, true
  ),
  (
    'slab-brownie',
    'Celebration Slab Brownie',
    'Large cuttable party slab',
    'An expansive single-slab canvas ready for chocolate greetings, festive toppings, and custom slice cuts.',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85',
    '16:9',
    ARRAY['weight-1kg', 'weight-1-5kg', 'weight-2kg', 'weight-custom'],
    true, false, false, false, false, null, 6, true
  )
ON CONFLICT (id) DO NOTHING;

-- 12.5 Customization Flavours
INSERT INTO public.customization_flavours (
  id, name, description, tasting_notes, image, preview_layer_url,
  color_hint, recommended_topping_ids, is_custom, sort_order, active
)
VALUES
  (
    'classic-fudge',
    'Classic Fudge',
    'Pure 55% Belgian dark couverture chocolate with a buttery, dense, melt-in-your-mouth crumb.',
    ARRAY['Intense dark cocoa', 'Melted butter', 'Caramelized sugar edge'],
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85',
    '#3B1F14',
    ARRAY['topping-chips', 'topping-walnut', 'topping-caramel'],
    false, 1, true
  ),
  (
    'triple-chocolate',
    'Triple Chocolate',
    'Layered with dark, milk, and Belgian white chocolate drops that puddle into molten pockets.',
    ARRAY['Rich milk chocolate', 'Bitter dark crumb', 'Creamy white drops'],
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85',
    '#2E140C',
    ARRAY['topping-chips', 'topping-extra-choc', 'topping-white-choc'],
    false, 2, true
  ),
  (
    'nutella',
    'Nutella Hazelnut Swirl',
    'Luscious thick ribbons of creamy roasted hazelnut Nutella baked directly into the batter.',
    ARRAY['Roasted Piedmont hazelnuts', 'Sweet cocoa cream', 'Silky ribbon'],
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85',
    '#4E2817',
    ARRAY['topping-hazelnut', 'topping-nutella', 'topping-chips'],
    false, 3, true
  ),
  (
    'biscoff',
    'Lotus Biscoff Crumble',
    'Spiced caramelized Belgian speculoos cookie butter marbled with crisp Biscoff biscuit chunks.',
    ARRAY['Caramelized cinnamon', 'Spiced brown sugar', 'Crispy crumb'],
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85',
    '#8E4D26',
    ARRAY['topping-cookies', 'topping-caramel', 'topping-white-choc'],
    false, 4, true
  ),
  (
    'pistachio',
    'Roasted Pistachio Luxe',
    'Fragrant slow-roasted emerald pistachio praline folding nutty sophistication into dark cocoa.',
    ARRAY['Earthy roasted pistachio', 'Mild floral sweetness', 'Velvety cocoa'],
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85',
    '#3D251A',
    ARRAY['topping-pistachio', 'topping-white-choc', 'topping-chips'],
    false, 5, true
  ),
  (
    'salted-caramel',
    'Salted Caramel Drizzle',
    'Handmade golden sea-salt caramel ribbons that bubble into chewy toffee fissures upon baking.',
    ARRAY['Flaky Maldon sea salt', 'Deep caramelized amber', 'Buttery fudge'],
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85',
    '#683318',
    ARRAY['topping-caramel', 'topping-almonds', 'topping-chips'],
    false, 6, true
  ),
  (
    'custom-flavour',
    'Custom Flavour Idea',
    'Have a unique confectionery vision? Tell us your dream combination and our chefs will bake it.',
    ARRAY['Bespoke recipe', 'Tailored ingredients', 'Chef crafted'],
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85',
    '#2E140C',
    ARRAY['topping-chips', 'topping-sprinkles'],
    true, 13, true
  )
ON CONFLICT (id) DO NOTHING;

-- 12.6 Customization Toppings
INSERT INTO public.customization_toppings (
  id, name, slug, description, category, image, preview_layer_url,
  compatible_styles, recommended_flavour_ids, price_adjustment, sort_order, active
)
VALUES
  (
    'topping-chips',
    'Belgian Chocolate Chips',
    'topping-chips',
    'Gourmet 55% dark chocolate drops scattered across the crust for a rich melt.',
    'crunch',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['classic-fudge', 'triple-chocolate'], 0, 1, true
  ),
  (
    'topping-almonds',
    'Toasted Almond Flakes',
    'topping-almonds',
    'Crisp golden-roasted Californian sliced almonds adding delicate crunch and nutty aroma.',
    'nuts',
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['classic-fudge', 'salted-caramel'], 0, 2, true
  ),
  (
    'topping-pistachio',
    'Roasted Pistachio Kernels',
    'topping-pistachio',
    'Crushed emerald pistachios offering earthy sweetness and a regal artisan aesthetic.',
    'nuts',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['pistachio', 'nutella', 'white-chocolate'], 0, 3, true
  ),
  (
    'topping-walnut',
    'Crisp Walnut Halves',
    'topping-walnut',
    'Generous buttery walnut pieces baked directly into the crackled chocolate crown.',
    'nuts',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['classic-fudge', 'dark-chocolate'], 0, 4, true
  ),
  (
    'topping-hazelnut',
    'Crushed Hazelnuts',
    'topping-hazelnut',
    'Slow-roasted fragrant hazelnut nibs paired perfectly with chocolate spread.',
    'nuts',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['nutella', 'triple-chocolate'], 0, 5, true
  ),
  (
    'topping-cookies',
    'Biscoff & Oreo Biscuit Crumb',
    'topping-cookies',
    'Crunchy golden caramelized speculoos and dark cocoa sandwich cookie chunks.',
    'crunch',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['biscoff', 'oreo'], 0, 6, true
  ),
  (
    'topping-caramel',
    'Salted Butter Caramel Drizzle',
    'topping-caramel',
    'Velvety golden ribbons of sea-salted toffee caramel piped generously across the top.',
    'drizzle',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['salted-caramel', 'classic-fudge'], 0, 7, true
  ),
  (
    'topping-extra-choc',
    'Glossy Dark Ganache Drip',
    'topping-extra-choc',
    'Silky warm 70% dark chocolate ganache dripping artfully over the edges.',
    'drizzle',
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['classic-fudge', 'triple-chocolate'], 0, 8, true
  ),
  (
    'topping-white-choc',
    'White Chocolate Swirls',
    'topping-white-choc',
    'Melted Belgian white chocolate drizzle providing elegant contrasting lines.',
    'drizzle',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['pistachio', 'biscoff'], 0, 9, true
  ),
  (
    'topping-nutella',
    'Warm Nutella Spread Bed',
    'topping-nutella',
    'A generous blanket of warm Nutella spread over the top before toppings are set.',
    'spread',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['nutella', 'classic-fudge'], 0, 10, true
  ),
  (
    'topping-sprinkles',
    'Celebration Sugar Pearls',
    'topping-sprinkles',
    'Festive pastel and golden sugar pearls for birthdays, milestones, and parties.',
    'decoration',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=400&q=80',
    null, ARRAY[]::text[], ARRAY['classic-fudge', 'triple-chocolate'], 0, 11, true
  )
ON CONFLICT (id) DO NOTHING;

-- 12.7 Homepage & Site Settings Default Records
INSERT INTO public.homepage_settings (id, data)
VALUES ('current', '{"heroTitle": "Artisanal Fudgy Brownies Baked for Pure Happiness", "heroSubtitle": "Handcrafted with Belgian couverture chocolate, pure butter, and love."}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_settings (id, data)
VALUES ('current', '{"brandName": "Happiee-Cakez", "tagline": "YOUR DAILY DOSE OF HAPPINESS", "whatsappPhone": "9150045343", "currency": "INR"}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- END OF ALL-IN-ONE SUPABASE SCHEMA MIGRATION
-- ==============================================================================


-- ==============================================================================
-- 11.2 TABLE-LEVEL ROLE PRIVILEGES & PERMISSIONS (CRITICAL FOR POSTGREST / SUPABASE)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;
