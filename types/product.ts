export type ProductCategory = "signature" | "classic" | "premium" | "special" | "slab" | "custom" | "box" | "flavour";

export type DietaryOption = "eggless" | "classic" | "both";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  sortOrder: number;
  active?: boolean;
}

export interface ProductBadge {
  label: string;
  variant?: "cocoa" | "sage" | "blush" | "cream";
}

export interface CustomizationOption {
  id: string;
  name: string;
  description: string;
  availableEggless: boolean;
  requiresPreorder: boolean;
}

export interface ProductVariant {
  id?: string;
  productId?: string;
  weight: string;
  price?: number | null;
  priceLabel?: string;
  available: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  categoryId: string;
  categoryName?: string;
  category?: ProductCategory;
  image: string;
  gallery?: string[];
  price?: number | null;
  priceLabel?: string;
  weights: string[];
  variants?: ProductVariant[];
  flavours?: string[];
  egglessAvailable: boolean;
  customizable: boolean;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;

  // Phase 9 Technical SEO fields
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  noindex?: boolean;

  // Backward compatibility fields for Phase 1 & 2 components
  tagline?: string;
  weightOptions?: string[];
  dietary?: DietaryOption;
  badges?: ProductBadge[];
  imageUrl?: string;
  imageAlt?: string;
  flavourNotes?: string[];
  isSignature?: boolean;
  isCustomizable?: boolean;
  isAvailable?: boolean;
}

export interface ProductFilterOptions {
  categoryId?: string;
  searchQuery?: string;
  egglessOnly?: boolean;
  customizableOnly?: boolean;
  sortBy?: "featured" | "name-asc" | "name-desc";
}

export interface OccasionItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  recommendedCategory: ProductCategory;
  imageUrl: string;
}
