-- ============================================================================
-- HAPPIEE-CAKEZ REAL PRODUCT CATALOG MIGRATION & SCHEMA
-- Source: Official Handwritten Brownie Price Sheet
-- Generated for Supabase SQL Editor
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 1,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    short_description TEXT,
    category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
    image TEXT NOT NULL,
    gallery TEXT[] DEFAULT '{}',
    price NUMERIC,
    price_label TEXT DEFAULT 'Price on enquiry',
    weights TEXT[] DEFAULT '{"250g", "500g", "1kg"}',
    flavours TEXT[] DEFAULT '{}',
    eggless_available BOOLEAN DEFAULT true,
    customizable BOOLEAN DEFAULT false,
    featured BOOLEAN DEFAULT false,
    active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 1,
    seo_title TEXT,
    seo_description TEXT,
    seo_keywords TEXT,
    og_title TEXT,
    og_description TEXT,
    og_image TEXT,
    canonical_url TEXT,
    noindex BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    weight TEXT NOT NULL,
    price NUMERIC,
    price_label TEXT,
    available BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(active);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_variants_product ON public.product_variants(product_id);

-- 5. PERMISSIONS & GRANTS
GRANT ALL PRIVILEGES ON TABLE public.categories TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.products TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.product_variants TO service_role;

GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT SELECT ON TABLE public.product_variants TO anon, authenticated;

-- 6. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

-- Categories RLS
DROP POLICY IF EXISTS "Public categories read" ON public.categories;
CREATE POLICY "Public categories read" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin categories all" ON public.categories;
CREATE POLICY "Admin categories all" ON public.categories FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Products RLS
DROP POLICY IF EXISTS "Public products read" ON public.products;
CREATE POLICY "Public products read" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin products all" ON public.products;
CREATE POLICY "Admin products all" ON public.products FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Product Variants RLS
DROP POLICY IF EXISTS "Public product variants read" ON public.product_variants;
CREATE POLICY "Public product variants read" ON public.product_variants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin product variants all" ON public.product_variants;
CREATE POLICY "Admin product variants all" ON public.product_variants FOR ALL TO service_role USING (true) WITH CHECK (true);


-- ============================================================================
-- 7. SEED DATA: 7 CATEGORIES
-- ============================================================================
INSERT INTO public.categories (id, slug, name, description, sort_order, active)
VALUES
    ('mini-bites', 'mini-bites', 'Mini & Bites', 'Bite-sized gourmet brownie cubes served with warm dipping ganache.', 1, true),
    ('brownie-boxes', 'brownie-boxes', 'Brownie Boxes', 'Curated assortments and luxury gift boxes for celebrations and sharing.', 2, true),
    ('classic', 'classic', 'Classic Brownies', 'Signature crinkly tops, dense molten centers, and pure cocoa bliss.', 3, true),
    ('chocolate-lovers', 'chocolate-lovers', 'Chocolate Lovers', 'Decadent multi-chocolate creations crafted with premium couverture.', 4, true),
    ('nutty-premium', 'nutty-premium', 'Nutty & Premium', 'Slow-roasted Californian almonds and handpicked roasted nuts.', 5, true),
    ('special-brownies', 'special-brownies', 'Special Brownies', 'Chewy cookie dough hybrids, molten molten-lava cores, and sea salt caramels.', 6, true),
    ('slab-brownies', 'slab-brownies', 'Slab Brownies', 'Generous uncut brownie slabs baked for celebrations and crowd feasts.', 7, true)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    sort_order = EXCLUDED.sort_order,
    active = EXCLUDED.active,
    updated_at = now();


-- ============================================================================
-- 8. SEED DATA: 14 REAL PRODUCTS
-- ============================================================================
INSERT INTO public.products (
    id, name, slug, description, short_description, category_id,
    image, gallery, price, price_label, weights, flavours,
    eggless_available, customizable, featured, active, sort_order
) VALUES
-- 1. Brownie Bites with Dip (Mini)
(
    'brownie-bites-with-dip',
    'Brownie Bites with Dip (Mini)',
    'brownie-bites-with-dip',
    'Tender, bite-sized brownie cubes with delicate crinkly tops, served with an individual ramekin of warm, slow-simmered dark chocolate fudge dipping sauce.',
    'Bite-sized fudge cubes paired with silky ganache dip container.',
    'mini-bites',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85'],
    250,
    '₹250 for 250g',
    ARRAY['250g'],
    ARRAY['Pure Cocoa Fudge', 'Warm Ganache Dip'],
    true, false, true, true, 1
),

-- 2. Assorted Brownie Box
(
    'assorted-brownie-box',
    'Assorted Brownie Box',
    'assorted-brownie-box',
    'A curated selection of our finest handmade brownie varieties in one elegant gift box. Perfect for gifting, celebrations, and tasting multiple gourmet flavours.',
    'Curated luxury gift box containing an assortment of our signature handcrafted brownie varieties.',
    'brownie-boxes',
    'https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g', '1kg'],
    ARRAY['Assorted Favourites', 'Gourmet Selection'],
    true, false, true, true, 2
),

-- 3. Classic Fudge Brownie
(
    'classic-fudge-brownie',
    'Classic Fudge Brownie',
    'classic-fudge-brownie',
    'Our quintessential artisan brownie. Baked with dark couverture chocolate and European butter to achieve that coveted glossy paper-thin crust and deep molten fudgy center.',
    'Signature paper-thin crinkle crust with an intensely dense, molten dark chocolate core.',
    'classic',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85'],
    250,
    'Starting from ₹250',
    ARRAY['250g', '500g', '1kg'],
    ARRAY['Pure Belgian Cocoa', 'Madagascar Vanilla'],
    true, false, true, true, 3
),

-- 4. Chess Brownie
(
    'chess-brownie',
    'Chess Brownie',
    'chess-brownie',
    'A show-stopping bakery specialty featuring a checkered mosaic pattern of rich dark couverture chocolate and velvety Madagascar vanilla custard batter.',
    'Striking checkered geometric pattern of dark chocolate and vanilla cream batter.',
    'classic',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['Dark Couverture', 'Madagascar Vanilla Chess'],
    true, false, true, true, 4
),

-- 5. Biscoff & Oreo Brownie
(
    'biscoff-oreo-brownie',
    'Biscoff & Oreo Brownie',
    'biscoff-oreo-brownie',
    'The ultimate cookie-fusion brownie. Molten fudge folded with spiced Lotus Biscoff cookie spread and generously crowned with crushed Oreo cookies.',
    'Spiced caramelized Lotus Biscoff swirl loaded with crunchy crushed Oreos.',
    'special-brownies',
    'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['Caramelized Biscoff', 'Dark Cocoa Oreo Crunch'],
    true, false, true, true, 5
),

-- 6. Salted Caramel Brownie
(
    'salted-caramel-brownie',
    'Salted Caramel Brownie',
    'salted-caramel-brownie',
    'House-made small-batch amber caramel gently rippled throughout a dark chocolate fudge batter, topped with flaky fleur de sel sea salt crystals.',
    'Handmade golden sea salt caramel swirled into gooey cocoa fudge.',
    'special-brownies',
    'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['Flaky Maldon Sea Salt', 'Artisanal Caramel'],
    true, false, true, true, 6
),

-- 7. Brookie Brownie
(
    'brookie-brownie',
    'Brookie Brownie',
    'brookie-brownie',
    'Two iconic desserts baked into one decadent slice: a golden, buttery chocolate chip cookie base fused together with a dense dark chocolate brownie crown.',
    'Half golden choc-chip cookie, half molten dark fudge brownie.',
    'special-brownies',
    'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['Golden Choc-Chip Cookie', 'Dark Chocolate Fudge'],
    true, false, true, true, 7
),

-- 8. Triple Chocolate Brownie
(
    'triple-chocolate-brownie',
    'Triple Chocolate Brownie',
    'triple-chocolate-brownie',
    'An unapologetic three-tier celebration of chocolate. Dark couverture cocoa dough infused with chunks of semi-sweet chocolate and creamy white chocolate callets.',
    'Loaded with dark, milk, and white couverture chocolate pockets.',
    'chocolate-lovers',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['Dark Couverture', 'Milk Chocolate', 'Creamy White Callets'],
    true, false, false, true, 8
),

-- 9. Dark & White Chocolate Brownie
(
    'dark-white-chocolate-brownie',
    'Dark & White Chocolate Brownie',
    'dark-white-chocolate-brownie',
    'Contrasting swirls of bittersweet 70% dark chocolate and creamy ivory white chocolate, producing a velvety marbled texture in every single bite.',
    'Artful dual-swirl of bittersweet 70% dark and velvety ivory white chocolate.',
    'chocolate-lovers',
    'https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['70% Bittersweet Cocoa', 'Ivory White Couverture'],
    true, false, false, true, 9
),

-- 10. Nutella Brownie
(
    'nutella-brownie',
    'Nutella Brownie',
    'nutella-brownie',
    'Swirled with generous ribbons of roasted hazelnut Nutella spread both inside the molten batter and drizzled hot across the crinkled top crust.',
    'Silky ribbons of rich Italian hazelnut cocoa spread swirled throughout.',
    'chocolate-lovers',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85'],
    NULL,
    '₹700 for 500g (Price on enquiry for 250g)',
    ARRAY['250g', '500g'],
    ARRAY['Roasted Hazelnuts', 'Nutella Swirl'],
    true, false, false, true, 10
),

-- 11. Choco Lava Brownie
(
    'choco-lava-brownie',
    'Choco Lava Brownie',
    'choco-lava-brownie',
    'Features a hidden molten chocolate truffle nestled right in the center. Warm slightly before eating to unleash a flowing river of warm chocolate ganache.',
    'Gooey molten lava center that flows with hot ganache when warmed.',
    'special-brownies',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85'],
    500,
    '₹500 for 250g',
    ARRAY['250g'],
    ARRAY['Molten Truffle Center', 'Flowing Dark Ganache'],
    true, false, false, true, 11
),

-- 12. Almond Brownie
(
    'almond-brownie',
    'Almond Brownie',
    'almond-brownie',
    'Oven-toasted Californian almond slivers folded inside and studded across the top crust for the ultimate buttery crunch paired with fudgy cocoa.',
    'Crunchy slow-toasted Californian almond slivers in rich cocoa fudge.',
    'nutty-premium',
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85'],
    NULL,
    'Price on enquiry',
    ARRAY['250g', '500g'],
    ARRAY['Toasted Almonds', 'Dark Couverture'],
    true, false, false, true, 12
),

-- 13. Pistachio Brownie
(
    'pistachio-brownie',
    'Pistachio Brownie',
    'pistachio-brownie',
    'Delicate Mediterranean pistachio cream layered into fudgy brownie batter and finished with chopped emerald pistachios. Currently made by special seasonal enquiry only.',
    'Special seasonal batch brownie featuring Iranian pistachios.',
    'nutty-premium',
    'https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85'],
    NULL,
    'Seasonal Enquiry Only',
    ARRAY['250g', '500g'],
    ARRAY['Emerald Pistachios', 'Nutty Fudge'],
    true, false, false, false, 13
),

-- 14. Slab Brownies
(
    'slab-brownies',
    'Slab Brownies',
    'slab-brownies',
    'A solid, uncut bakery sheet of dense fudge brownie, ready to be sliced to your own preferred portion sizes or decorated for parties and gatherings.',
    'Uncut, generous bakery slab perfect for parties and custom celebration slices.',
    'slab-brownies',
    'https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85',
    ARRAY['https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85'],
    400,
    'Starting from ₹400',
    ARRAY['250g', '500g'],
    ARRAY['Solid Sheet Slab', 'Custom Portioning'],
    true, true, false, true, 14
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    slug = EXCLUDED.slug,
    description = EXCLUDED.description,
    short_description = EXCLUDED.short_description,
    category_id = EXCLUDED.category_id,
    image = EXCLUDED.image,
    gallery = EXCLUDED.gallery,
    price = EXCLUDED.price,
    price_label = EXCLUDED.price_label,
    weights = EXCLUDED.weights,
    flavours = EXCLUDED.flavours,
    eggless_available = EXCLUDED.eggless_available,
    customizable = EXCLUDED.customizable,
    featured = EXCLUDED.featured,
    active = EXCLUDED.active,
    sort_order = EXCLUDED.sort_order,
    updated_at = now();


-- ============================================================================
-- 9. SEED DATA: PRODUCT VARIANTS (EXACT HANDWRITTEN PRICE SHEET WEIGHTS & PRICES)
-- ============================================================================
INSERT INTO public.product_variants (
    id, product_id, weight, price, price_label, available, sort_order
) VALUES
-- 1. Brownie Bites with Dip (Mini)
('bites-250g', 'brownie-bites-with-dip', '250g', 250, '₹250', true, 1),

-- 2. Assorted Brownie Box
('assorted-250g', 'assorted-brownie-box', '250g', 400, '₹400', true, 1),
('assorted-500g', 'assorted-brownie-box', '500g', 750, '₹750', true, 2),
('assorted-1kg',  'assorted-brownie-box', '1kg', 1350, '₹1350', true, 3),

-- 3. Classic Fudge Brownie
('classic-250g', 'classic-fudge-brownie', '250g', 250, '₹250', true, 1),
('classic-500g', 'classic-fudge-brownie', '500g', 450, '₹450', true, 2),
('classic-1kg',  'classic-fudge-brownie', '1kg',  700, '₹700', true, 3),

-- 4. Chess Brownie
('chess-250g', 'chess-brownie', '250g', 400, '₹400', true, 1),
('chess-500g', 'chess-brownie', '500g', 750, '₹750', true, 2),

-- 5. Biscoff & Oreo Brownie
('biscoff-250g', 'biscoff-oreo-brownie', '250g', 400, '₹400', true, 1),
('biscoff-500g', 'biscoff-oreo-brownie', '500g', 750, '₹750', true, 2),

-- 6. Salted Caramel Brownie
('caramel-250g', 'salted-caramel-brownie', '250g', 400, '₹400', true, 1),
('caramel-500g', 'salted-caramel-brownie', '500g', 750, '₹750', true, 2),

-- 7. Brookie Brownie
('brookie-250g', 'brookie-brownie', '250g', 400, '₹400', true, 1),
('brookie-500g', 'brookie-brownie', '500g', 700, '₹700', true, 2),

-- 8. Triple Chocolate Brownie
('triple-250g', 'triple-chocolate-brownie', '250g', 400, '₹400', true, 1),
('triple-500g', 'triple-chocolate-brownie', '500g', 750, '₹750', true, 2),

-- 9. Dark & White Chocolate Brownie
('darkwhite-250g', 'dark-white-chocolate-brownie', '250g', 400, '₹400', true, 1),
('darkwhite-500g', 'dark-white-chocolate-brownie', '500g', 750, '₹750', true, 2),

-- 10. Nutella Brownie (250g overwritten/unclear -> Price on enquiry, 500g -> ₹700)
('nutella-250g', 'nutella-brownie', '250g', NULL, 'Price on enquiry', true, 1),
('nutella-500g', 'nutella-brownie', '500g', 700, '₹700', true, 2),

-- 11. Choco Lava Brownie (250g -> ₹500, other weights unavailable)
('chocolava-250g', 'choco-lava-brownie', '250g', 500, '₹500', true, 1),

-- 12. Almond Brownie (250g & 500g overwritten -> Price on enquiry)
('almond-250g', 'almond-brownie', '250g', NULL, 'Price on enquiry', true, 1),
('almond-500g', 'almond-brownie', '500g', NULL, 'Price on enquiry', true, 2),

-- 13. Pistachio Brownie (Marked X in source -> Unavailable / enquiry-only)
('pistachio-250g', 'pistachio-brownie', '250g', NULL, 'Price on enquiry', false, 1),
('pistachio-500g', 'pistachio-brownie', '500g', NULL, 'Price on enquiry', false, 2),

-- 14. Slab Brownies
('slab-250g', 'slab-brownies', '250g', 400, '₹400', true, 1),
('slab-500g', 'slab-brownies', '500g', 700, '₹700', true, 2)
ON CONFLICT (id) DO UPDATE SET
    product_id = EXCLUDED.product_id,
    weight = EXCLUDED.weight,
    price = EXCLUDED.price,
    price_label = EXCLUDED.price_label,
    available = EXCLUDED.available,
    sort_order = EXCLUDED.sort_order,
    updated_at = now();
