export interface SiteSettings {
  brandName: string;
  tagline: string;
  phone: string;
  phoneDisplay: string;
  whatsappNumber: string;
  instagramHandle: string;
  instagramUrl: string;
  email?: string;
  address?: string;
  operatingHours: string;
  preorderNotice: string;
  locationNote: string;
  timezone?: string;
  logoUrl?: string;
  mobileLogoUrl?: string;
  faviconUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;

  // Phase 9 Technical SEO & Local SEO extensions
  defaultOgImage?: string;
  siteKeywords?: string;
  twitterCard?: "summary" | "summary_large_image";
  googleVerification?: string;
  robotsNoIndex?: boolean;
  robotsNoFollow?: boolean;
  canonicalBaseUrl?: string;
  homepageTitle?: string;
  homepageDescription?: string;
  aboutTitle?: string;
  aboutDescription?: string;
  contactTitle?: string;
  contactDescription?: string;
  customizeTitle?: string;
  customizeDescription?: string;

  // Authentic Local SEO address properties (optional; only used if admin configures)
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}
