import { Product } from "@/types/product";

export const products: Product[] = [
  // ==========================================
  // 1. MINI & BITES
  // ==========================================
  {
    id: "brownie-bites-with-dip",
    name: "Brownie Bites with Dip (Mini)",
    slug: "brownie-bites-with-dip",
    description:
      "Tender, bite-sized brownie cubes with delicate crinkly tops, served with an individual ramekin of warm, slow-simmered dark chocolate fudge dipping sauce.",
    shortDescription: "Bite-sized fudge cubes paired with silky ganache dip container.",
    categoryId: "mini-bites",
    categoryName: "Mini & Bites",
    image:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 250,
    priceLabel: "₹250 for 250g",
    weights: ["250g"],
    variants: [
      {
        id: "bites-250g",
        productId: "brownie-bites-with-dip",
        weight: "250g",
        price: 250,
        priceLabel: "₹250",
        available: true,
        sortOrder: 1,
      },
    ],
    flavours: ["Pure Cocoa Fudge", "Warm Ganache Dip"],
    flavourNotes: ["Bite-Sized Fudge", "Warm Ganache Dip", "Sharing Tub"],
    egglessAvailable: true,
    customizable: false,
    featured: true,
    active: true,
    sortOrder: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Mini brownie bites stacked next to a rich chocolate ganache dip container",
    isSignature: true,
    isAvailable: true,
  },

  // ==========================================
  // 2. BROWNIE BOXES
  // ==========================================
  {
    id: "assorted-brownie-box",
    name: "Assorted Brownie Box",
    slug: "assorted-brownie-box",
    description:
      "A curated selection of our finest handmade brownie varieties in one elegant gift box. Perfect for gifting, celebrations, and tasting multiple gourmet flavours.",
    shortDescription:
      "Curated luxury gift box containing an assortment of our signature handcrafted brownie varieties.",
    categoryId: "brownie-boxes",
    categoryName: "Brownie Boxes",
    image:
      "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 400,
    priceLabel: "Starting from ₹400",
    weights: ["250g", "500g", "1kg"],
    variants: [
      {
        id: "assorted-250g",
        productId: "assorted-brownie-box",
        weight: "250g",
        price: 400,
        priceLabel: "₹400",
        available: true,
        sortOrder: 1,
      },
      {
        id: "assorted-500g",
        productId: "assorted-brownie-box",
        weight: "500g",
        price: 750,
        priceLabel: "₹750",
        available: true,
        sortOrder: 2,
      },
      {
        id: "assorted-1kg",
        productId: "assorted-brownie-box",
        weight: "1kg",
        price: 1350,
        priceLabel: "₹1350",
        available: true,
        sortOrder: 3,
      },
    ],
    flavours: ["Assorted Signature Varieties"],
    flavourNotes: ["Multi-Flavour Variety", "Gift Packaging", "Gourmet Tasting"],
    egglessAvailable: true,
    customizable: true,
    featured: true,
    active: true,
    sortOrder: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Luxury assorted brownie gift box with multiple delicious varieties",
    isSignature: true,
    isAvailable: true,
  },

  // ==========================================
  // 3. CLASSIC
  // ==========================================
  {
    id: "classic-fudge-brownie",
    name: "Classic Fudge Brownie",
    slug: "classic-fudge-brownie",
    description:
      "Our quintessential brownie: rich, dense, and deeply fudgy with a delicate paper-thin crinkly crust that melts on the tongue. Made with pure couverture chocolate.",
    shortDescription:
      "Pure, timeless couverture chocolate indulgence with a paper-thin crinkly crust.",
    categoryId: "classic",
    categoryName: "Classic",
    image:
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 250,
    priceLabel: "Starting from ₹250",
    weights: ["250g", "500g", "1kg"],
    variants: [
      {
        id: "classic-250g",
        productId: "classic-fudge-brownie",
        weight: "250g",
        price: 250,
        priceLabel: "₹250",
        available: true,
        sortOrder: 1,
      },
      {
        id: "classic-500g",
        productId: "classic-fudge-brownie",
        weight: "500g",
        price: 450,
        priceLabel: "₹450",
        available: true,
        sortOrder: 2,
      },
      {
        id: "classic-1kg",
        productId: "classic-fudge-brownie",
        weight: "1kg",
        price: 700,
        priceLabel: "₹700",
        available: true,
        sortOrder: 3,
      },
    ],
    flavours: ["Pure Couverture", "Dense Chocolate Fudge"],
    flavourNotes: ["Crinkly Top", "Deep Cocoa Aroma", "Slow Baked"],
    egglessAvailable: true,
    customizable: true,
    featured: true,
    active: true,
    sortOrder: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Thick fudgy square chocolate brownie with rich glossy texture and crinkled top",
    isSignature: false,
    isAvailable: true,
  },

  // ==========================================
  // 4. SPECIAL BROWNIES
  // ==========================================
  {
    id: "chess-brownie",
    name: "Chess Brownie",
    slug: "chess-brownie",
    description:
      "An intricate checkerboard creation crafted with alternating squares of intense dark cocoa fudge and velvety Belgian white chocolate. Visually striking and dense.",
    shortDescription: "Artisanal dark and white chocolate checkerboard fudge brownie.",
    categoryId: "special-brownies",
    categoryName: "Special Brownies",
    image:
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 400,
    priceLabel: "Starting from ₹400",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "chess-250g",
        productId: "chess-brownie",
        weight: "250g",
        price: 400,
        priceLabel: "₹400",
        available: true,
        sortOrder: 1,
      },
      {
        id: "chess-500g",
        productId: "chess-brownie",
        weight: "500g",
        price: 750,
        priceLabel: "₹750",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Dark Couverture", "Belgian White Chocolate"],
    flavourNotes: ["Dark Couverture", "Belgian White Chocolate", "Checkerboard Design"],
    egglessAvailable: true,
    customizable: true,
    featured: true,
    active: true,
    sortOrder: 4,
    imageUrl:
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Happiee-Cakez Chess Brownie with dark and white chocolate checkerboard pattern",
    isSignature: true,
    isAvailable: true,
  },
  {
    id: "biscoff-oreo-brownie",
    name: "Biscoff / Oreo Brownie",
    slug: "biscoff-oreo-brownie",
    description:
      "Two iconic confections in one: caramelized Lotus Biscoff spread and crushed speculoos biscuits combined with crunchy dark Oreo cookie crumbles on dark chocolate fudge.",
    shortDescription: "Caramelized Biscoff cookie spread and crunchy Oreo pieces on dark fudge.",
    categoryId: "special-brownies",
    categoryName: "Special Brownies",
    image:
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 400,
    priceLabel: "Starting from ₹400",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "biscoff-250g",
        productId: "biscoff-oreo-brownie",
        weight: "250g",
        price: 400,
        priceLabel: "₹400",
        available: true,
        sortOrder: 1,
      },
      {
        id: "biscoff-500g",
        productId: "biscoff-oreo-brownie",
        weight: "500g",
        price: 750,
        priceLabel: "₹750",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Lotus Biscoff Speculoos", "Dark Oreo Biscuit Crumb"],
    flavourNotes: ["Spiced Caramel", "Crunchy Cookie Crust", "Creamy Cocoa"],
    egglessAvailable: true,
    customizable: true,
    featured: true,
    active: true,
    sortOrder: 10,
    imageUrl:
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Gourmet brownie topped with caramelized Lotus Biscoff swirl and Oreo cookie crumbs",
    isSignature: false,
    isAvailable: true,
  },
  {
    id: "salted-caramel-brownie",
    name: "Salted Caramel Brownie",
    slug: "salted-caramel-brownie",
    description:
      "Hand-stirred golden butter caramel drizzled over a dense dark chocolate base and finished with flaky sea salt crystals to elevate the buttery cocoa flavours.",
    shortDescription: "Rich dark fudge crowned with golden sea salt caramel ribbons.",
    categoryId: "special-brownies",
    categoryName: "Special Brownies",
    image:
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 350,
    priceLabel: "Starting from ₹350",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "caramel-250g",
        productId: "salted-caramel-brownie",
        weight: "250g",
        price: 350,
        priceLabel: "₹350",
        available: true,
        sortOrder: 1,
      },
      {
        id: "caramel-500g",
        productId: "salted-caramel-brownie",
        weight: "500g",
        price: 650,
        priceLabel: "₹650",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Golden Sea Salt Caramel", "Fudgy Dark Cocoa"],
    flavourNotes: ["Sweet & Salty Contrast", "Buttery Toffee", "Melted Caramel Fissures"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 11,
    imageUrl:
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Fudgy dark chocolate brownie topped with glossy golden salted caramel drizzle",
    isSignature: false,
    isAvailable: true,
  },
  {
    id: "brookie-brownie",
    name: "Brookie Brownie",
    slug: "brookie-brownie",
    description:
      "The ultimate duo: chewy golden chocolate-chip cookie dough baked on top of a dense, fudgy couverture chocolate brownie foundation.",
    shortDescription: "Golden chocolate-chip cookie dough baked over fudgy chocolate brownie.",
    categoryId: "special-brownies",
    categoryName: "Special Brownies",
    image:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 400,
    priceLabel: "Starting from ₹400",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "brookie-250g",
        productId: "brookie-brownie",
        weight: "250g",
        price: 400,
        priceLabel: "₹400",
        available: true,
        sortOrder: 1,
      },
      {
        id: "brookie-500g",
        productId: "brookie-brownie",
        weight: "500g",
        price: 750,
        priceLabel: "₹750",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Choc-Chip Cookie Dough", "Couverture Fudge Brownie"],
    flavourNotes: ["Golden Cookie Layer", "Deep Fudgy Base", "Dual Texture Delight"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 12,
    imageUrl:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Brookie brownie showing chewy chocolate chip cookie layer baked over fudgy dark brownie",
    isSignature: false,
    isAvailable: true,
  },

  // ==========================================
  // 5. CHOCOLATE LOVERS
  // ==========================================
  {
    id: "triple-chocolate-brownie",
    name: "Triple Chocolate Brownie",
    slug: "triple-chocolate-brownie",
    description:
      "Pure chocolate decadence featuring dark couverture chocolate, milk chocolate chunks, and white chocolate drops folded into a molten-centered fudge brownie.",
    shortDescription: "Dense chocolate brownie loaded with three tiers of rich chocolate chunks.",
    categoryId: "chocolate-lovers",
    categoryName: "Chocolate Lovers",
    image:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 400,
    priceLabel: "Starting from ₹400",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "triple-250g",
        productId: "triple-chocolate-brownie",
        weight: "250g",
        price: 400,
        priceLabel: "₹400",
        available: true,
        sortOrder: 1,
      },
      {
        id: "triple-500g",
        productId: "triple-chocolate-brownie",
        weight: "500g",
        price: 750,
        priceLabel: "₹750",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Dark Chocolate", "Milk Chocolate Chunks", "White Chocolate Drops"],
    flavourNotes: ["Triple Layered Cocoa", "Melted Chocolate Pockets", "Intense Decadence"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 5,
    imageUrl:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Dense dark chocolate brownie filled with rich milk and white chocolate chunks",
    isSignature: false,
    isAvailable: true,
  },
  {
    id: "dark-white-chocolate-brownie",
    name: "Dark / White Chocolate Brownie",
    slug: "dark-white-chocolate-brownie",
    description:
      "The harmonious balance of deep, intense 70% dark chocolate batter swirled with creamy Belgian white chocolate for a contrast of bittersweet and silky sweetness.",
    shortDescription: "Dark chocolate fudge swirled with creamy Belgian white chocolate.",
    categoryId: "chocolate-lovers",
    categoryName: "Chocolate Lovers",
    image:
      "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 350,
    priceLabel: "Starting from ₹350",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "darkwhite-250g",
        productId: "dark-white-chocolate-brownie",
        weight: "250g",
        price: 350,
        priceLabel: "₹350",
        available: true,
        sortOrder: 1,
      },
      {
        id: "darkwhite-500g",
        productId: "dark-white-chocolate-brownie",
        weight: "500g",
        price: 650,
        priceLabel: "₹650",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["70% Dark Couverture", "Belgian White Chocolate Swirl"],
    flavourNotes: ["Bittersweet Cocoa", "Silky White Chocolate", "Marbled Pattern"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 6,
    imageUrl:
      "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Dark chocolate brownie marbled with delicate Belgian white chocolate ribbons",
    isSignature: false,
    isAvailable: true,
  },
  {
    id: "nutella-brownie",
    name: "Nutella Brownie",
    slug: "nutella-brownie",
    description:
      "A fudgy couverture brownie layered with generous swirls of authentic hazelnut Nutella spread that stays soft and glossy after baking.",
    shortDescription: "Fudgy brownie swirled with generous ribbons of roasted hazelnut Nutella.",
    categoryId: "chocolate-lovers",
    categoryName: "Chocolate Lovers",
    image:
      "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 700,
    priceLabel: "₹700 for 500g (250g on enquiry)",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "nutella-250g",
        productId: "nutella-brownie",
        weight: "250g",
        price: null,
        priceLabel: "Price on enquiry",
        available: true,
        sortOrder: 1,
      },
      {
        id: "nutella-500g",
        productId: "nutella-brownie",
        weight: "500g",
        price: 700,
        priceLabel: "₹700",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Nutella Hazelnut Swirl", "Pure Dark Cocoa"],
    flavourNotes: ["Roasted Hazelnuts", "Gooey Nutella Pockets", "Velvety Spread"],
    egglessAvailable: true,
    customizable: true,
    featured: true,
    active: true,
    sortOrder: 9,
    imageUrl:
      "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Fudgy chocolate brownie topped with glossy roasted hazelnut Nutella swirl",
    isSignature: true,
    isAvailable: true,
  },
  {
    id: "choco-lava-brownie",
    name: "Choco Lava Brownie",
    slug: "choco-lava-brownie",
    description:
      "An indulgent individual brownie with a rich, molten liquid chocolate core that cascades forth when cut. Best enjoyed warmed.",
    shortDescription: "Decadent brownie concealing a rich molten liquid chocolate center.",
    categoryId: "chocolate-lovers",
    categoryName: "Chocolate Lovers",
    image:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 500,
    priceLabel: "₹500 for 250g",
    weights: ["250g"],
    variants: [
      {
        id: "chocolava-250g",
        productId: "choco-lava-brownie",
        weight: "250g",
        price: 500,
        priceLabel: "₹500",
        available: true,
        sortOrder: 1,
      },
    ],
    flavours: ["Molten Dark Ganache Core", "Rich Couverture Sponge"],
    flavourNotes: ["Flowing Molten Core", "Warm Chocolate Eruption", "Serve Warm"],
    egglessAvailable: true,
    customizable: false,
    featured: true,
    active: true,
    sortOrder: 13,
    imageUrl:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Warm chocolate lava brownie with rich molten center flowing out onto plate",
    isSignature: true,
    isAvailable: true,
  },

  // ==========================================
  // 6. NUTTY & PREMIUM
  // ==========================================
  {
    id: "almond-brownie",
    name: "Almond Brownie",
    slug: "almond-brownie",
    description:
      "Slow-baked dark chocolate brownie loaded with toasted Californian sliced almonds for an earthy, aromatic crunch in every bite.",
    shortDescription: "Rich dark fudge studded with golden roasted Californian almond flakes.",
    categoryId: "nutty-premium",
    categoryName: "Nutty & Premium",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
    ],
    price: null,
    priceLabel: "Price on enquiry",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "almond-250g",
        productId: "almond-brownie",
        weight: "250g",
        price: null,
        priceLabel: "Price on enquiry",
        available: true,
        sortOrder: 1,
      },
      {
        id: "almond-500g",
        productId: "almond-brownie",
        weight: "500g",
        price: null,
        priceLabel: "Price on enquiry",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Dark Fudge", "Roasted Californian Almonds"],
    flavourNotes: ["Toasted Almond Crunch", "Earthy Nut Aroma", "Dark Chocolate Fudge"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 7,
    imageUrl:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Gourmet dark brownie topped generously with toasted sliced almond flakes",
    isSignature: false,
    isAvailable: true,
  },
  {
    id: "pistachio-brownie",
    name: "Pistachio Brownie",
    slug: "pistachio-brownie",
    description:
      "Luxurious emerald pistachio praline and crushed roasted pistachios folded into slow-baked couverture chocolate fudge.",
    shortDescription: "Regal dark chocolate brownie folded with crushed roasted emerald pistachios.",
    categoryId: "nutty-premium",
    categoryName: "Nutty & Premium",
    image:
      "https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85",
    ],
    price: null,
    priceLabel: "Price on enquiry",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "pistachio-250g",
        productId: "pistachio-brownie",
        weight: "250g",
        price: null,
        priceLabel: "Price on enquiry",
        available: false,
        sortOrder: 1,
      },
      {
        id: "pistachio-500g",
        productId: "pistachio-brownie",
        weight: "500g",
        price: null,
        priceLabel: "Price on enquiry",
        available: false,
        sortOrder: 2,
      },
    ],
    flavours: ["Emerald Pistachio Praline", "Dark Couverture"],
    flavourNotes: ["Roasted Emerald Pistachio", "Luxury Nut Praline", "Enquiry Only"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 8,
    imageUrl:
      "https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Artisanal brownie finished with vibrant crushed roasted emerald pistachios",
    isSignature: false,
    isAvailable: false,
  },

  // ==========================================
  // 7. SLAB BROWNIES
  // ==========================================
  {
    id: "slab-brownies",
    name: "Slab Brownies",
    slug: "slab-brownies",
    description:
      "Generous party-size uncut brownie slab baked with pure couverture chocolate. Ideal for celebrations, birthdays, custom letter piping, and family feasts.",
    shortDescription: "Large rectangular party slab of artisanal couverture fudge brownie.",
    categoryId: "slab-brownies",
    categoryName: "Slab Brownies",
    image:
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    ],
    price: 400,
    priceLabel: "Starting from ₹400",
    weights: ["250g", "500g"],
    variants: [
      {
        id: "slab-250g",
        productId: "slab-brownies",
        weight: "250g",
        price: 400,
        priceLabel: "₹400",
        available: true,
        sortOrder: 1,
      },
      {
        id: "slab-500g",
        productId: "slab-brownies",
        weight: "500g",
        price: 750,
        priceLabel: "₹750",
        available: true,
        sortOrder: 2,
      },
    ],
    flavours: ["Customizable Party Slab", "Celebration Fudgy Base"],
    flavourNotes: ["Large Party Format", "Custom Letter Piping", "Crowd Pleaser"],
    egglessAvailable: true,
    customizable: true,
    featured: false,
    active: true,
    sortOrder: 14,
    imageUrl:
      "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Large rectangular celebration brownie slab freshly baked with crinkled crust",
    isSignature: false,
    isAvailable: true,
  },
];

export const customizationHighlights = [
  {
    id: "sizes",
    name: "Custom Sizes & Portions",
    description: "From 250g personal treats to 1kg celebration boxes and uncut slabs.",
  },
  {
    id: "eggless",
    name: "100% Pure Eggless",
    description: "Authentic dense fudgy texture with our signature eggless couverture recipe.",
  },
  {
    id: "letters",
    name: "Celebration Letter & Number Brownies",
    description: "Custom cut chocolate brownies shaped into milestone numbers or initials.",
  },
  {
    id: "toppings",
    name: "Gourmet Toppings & Inclusions",
    description: "Lotus Biscoff, roasted Californian almonds, salted caramel, and Oreos.",
  },
  {
    id: "gifting",
    name: "Artisanal Boutique Packaging",
    description: "Delivered in ribbon-tied luxury gift boxes with personalized gift notes.",
  },
  {
    id: "freshness",
    name: "Small-Batch Fresh Kitchen Dispatch",
    description: "Every brownie is baked fresh to order for peak fudgy indulgence.",
  },
];

export const occasionList = [
  {
    id: "birthdays",
    title: "Birthdays & Milestones",
    subtitle: "Custom Letter & Number Brownies",
    description: "Make birthdays unforgettable with personalized chocolate number cakes and celebratory slabs.",
    imageUrl: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80",
    recommendedCategory: "custom",
  },
  {
    id: "gifting",
    title: "Gifting & Celebrations",
    subtitle: "Curated Assorted Gift Boxes",
    description: "Luxury brownie boxes featuring our bestselling handcrafted couverture varieties.",
    imageUrl: "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=800&q=80",
    recommendedCategory: "box",
  },
  {
    id: "cravings",
    title: "Sweet Cravings & Tea Time",
    subtitle: "Signature Brownie Bites with Dip",
    description: "Tender fudge cubes paired with silky dark chocolate ganache dip for pure afternoon comfort.",
    imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
    recommendedCategory: "signature",
  },
];

