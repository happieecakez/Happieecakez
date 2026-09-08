export type OfferType =
  | "percentage"
  | "fixed"
  | "special_price"
  | "combo"
  | "enquiry_only";

export type OfferDiscountType = "percentage" | "fixed" | "none";

export type OfferStatus = "draft" | "scheduled" | "active" | "expired" | "inactive";

export interface Offer {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  description: string;
  offerType: OfferType;
  discountType?: OfferDiscountType | null;
  discountValue?: number | null;
  bannerImage?: string | null;
  startAt?: string | null; // ISO string in UTC or with offset
  endAt?: string | null; // ISO string in UTC or with offset
  active: boolean;
  featured: boolean;
  sortOrder: number;
  appliesToAll: boolean;
  applicableProductIds?: string[];
  createdAt?: string;
  updatedAt?: string;

  // Phase 9 Technical SEO fields
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  noindex?: boolean;
}

export interface OfferProductRelation {
  offerId: string;
  productId: string;
}

export interface CreateOfferInput {
  title: string;
  slug?: string;
  shortDescription?: string | null;
  description: string;
  offerType: OfferType;
  discountType?: OfferDiscountType | null;
  discountValue?: number | null;
  bannerImage?: string | null;
  startAt?: string | null;
  endAt?: string | null;
  active?: boolean;
  featured?: boolean;
  sortOrder?: number;
  appliesToAll?: boolean;
  applicableProductIds?: string[];

  // Phase 9 Technical SEO fields
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  noindex?: boolean;
}

export interface OfferBannerData {
  id: string;
  isActive: boolean;
  badgeText: string;
  title: string;
  description: string;
  ctaText?: string;
  ctaLink?: string;
}
