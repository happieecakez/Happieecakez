import { Category } from "@/types/product";

export const categories: Category[] = [
  {
    id: "signature",
    slug: "signature",
    name: "Signature Brownies",
    description: "Our signature creations crafted with intricate designs and silky ganache dips.",
    sortOrder: 1,
  },
  {
    id: "classic",
    slug: "classic",
    name: "Classic Brownies",
    description: "Pure, timeless couverture fudges with paper-thin crinkly crusts.",
    sortOrder: 2,
  },
  {
    id: "premium",
    slug: "premium",
    name: "Premium Flavours",
    description: "Roasted nuts, speculoos spreads, and gourmet swirled caramel combinations.",
    sortOrder: 3,
  },
  {
    id: "special",
    slug: "special",
    name: "Special Brownies",
    description: "Assorted sampler boxes, cookie brookies, and molten lava cores.",
    sortOrder: 4,
  },
  {
    id: "slab",
    slug: "slab",
    name: "Slab Brownies",
    description: "Large party-ready slabs custom-portioned for family gatherings.",
    sortOrder: 5,
  },
  {
    id: "custom",
    slug: "custom",
    name: "Custom Brownies",
    description: "Personalized letter and number shapes handcrafted for milestone celebrations.",
    sortOrder: 6,
  },
];
