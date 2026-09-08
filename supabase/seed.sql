-- ==============================================================================
-- Happiee-Cakez Supabase Production Seed Data
-- ==============================================================================
-- ONLY authentic bakery catalogue items and settings are seeded.
-- ZERO fake customer enquiries, ZERO fake reviews, ZERO fake ratings.
-- ==============================================================================

-- 1. Initial Categories
insert into public.categories (id, slug, name, description, active, sort_order)
values
  ('signature', 'signature', 'Signature Creations', 'Our bespoke artisanal masterpieces crafted for extraordinary moments.', true, 1),
  ('classic', 'classic', 'Classic Favourites', 'Time-honoured recipes baked with pure Belgian couverture chocolate.', true, 2),
  ('premium', 'premium', 'Premium Nut & Luxe', 'Decadent fudgy brownies loaded with roasted nuts and premium pralines.', true, 3),
  ('slab', 'slab', 'Celebration Slabs', 'Generous brownie slabs baked fresh for celebrations, parties, and gifts.', true, 4)
on conflict (id) do nothing;

-- 2. Initial Products
insert into public.products (
  id, name, slug, description, short_description, category_id, image, gallery,
  price, price_label, weights, flavours, eggless_available, customizable, featured, active, sort_order
)
values
  (
    'chess-brownie',
    'Chess Brownie',
    'chess-brownie',
    'A show-stopping artisanal checkered brownie masterpiece alternating rich dark chocolate fudge and velvety cream layers. Baked in small batches for celebrations.',
    'Artisanal checkered dark and cream chocolate brownie.',
    'signature',
    'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    array['https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    array['500g', '1kg', 'Celebration Slab'],
    array['Dark Chocolate Fudge', 'Classic Cocoa'],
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
    array['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    array['Box of 12', 'Box of 24'],
    array['Classic Fudge', 'Nutella Dip'],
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
    array['https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    array['Box of 4', 'Box of 6', '500g', '1kg'],
    array['Classic Chocolate'],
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
    array['https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    array['Box of 4', 'Box of 6', '500g', '1kg'],
    array['Nutella Hazelnut'],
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
    array['https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    array['Box of 4', 'Box of 6', '500g'],
    array['Lotus Biscoff', 'Oreo Cookie Crunch'],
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
    array['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'],
    null,
    'Price on enquiry',
    array['1kg', '1.5kg', '2kg'],
    array['Assorted', 'Double Chocolate', 'Walnut'],
    true,
    true,
    true,
    true,
    6
  )
on conflict (id) do nothing;

-- 3. Initial Active Promotion (Weekend Special)
insert into public.offers (
  id, title, slug, short_description, description,
  offer_type, discount_type, discount_value, banner_image,
  active, featured, sort_order, applies_to_all
)
values (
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
on conflict (id) do nothing;
