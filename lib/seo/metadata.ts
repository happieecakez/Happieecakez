import type { Metadata } from "next";
import { SiteSettings } from "@/types/settings";
import { Product, Category } from "@/types/product";
import { Offer } from "@/types/offer";
import {
  BRAND_NAME,
  DEFAULT_OG_IMAGE,
  DEFAULT_KEYWORDS,
  DEFAULT_PAGE_TITLES,
  DEFAULT_PAGE_DESCRIPTIONS,
  DEFAULT_SITE_URL,
} from "./constants";
import { generateCanonicalUrl, truncateMetaDescription, cleanKeywords } from "./helpers";

export interface PageMetadataOptions {
  title?: string;
  description?: string;
  path?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  keywords?: string[];
  noindex?: boolean;
  nofollow?: boolean;
}

/**
 * Universal Page Metadata Generator using Next.js Metadata API
 */
export function generatePageMetadata(
  options: PageMetadataOptions = {},
  settings?: Partial<SiteSettings> | null
): Metadata {
  const brand = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;
  const canonicalUrl = generateCanonicalUrl(options.path || "/", baseUrl);

  const title = options.title || settings?.seoTitle || DEFAULT_PAGE_TITLES.home;
  const description = truncateMetaDescription(
    options.description || settings?.seoDescription || DEFAULT_PAGE_DESCRIPTIONS.home
  );

  const ogImage = options.ogImage || settings?.defaultOgImage || DEFAULT_OG_IMAGE;

  const keywords = cleanKeywords([
    ...DEFAULT_KEYWORDS,
    ...(settings?.siteKeywords ? [settings.siteKeywords] : []),
    ...(options.keywords || []),
  ]);

  const allowIndex =
    options.noindex !== undefined
      ? !options.noindex
      : settings?.robotsNoIndex
      ? false
      : true;

  const allowFollow =
    options.nofollow !== undefined
      ? !options.nofollow
      : settings?.robotsNoFollow
      ? false
      : true;

  return {
    title,
    description,
    keywords,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.png", type: "image/png", sizes: "192x192" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: ["/favicon.ico"],
    },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: brand,
      locale: "en_IN",
      type: options.ogType || "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${brand} - Artisanal Brownies`,
        },
      ],
    },
    twitter: {
      card: settings?.twitterCard || "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: allowIndex,
      follow: allowFollow,
      googleBot: {
        index: allowIndex,
        follow: allowFollow,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

/**
 * Generate Dynamic Product Metadata
 */
export function generateProductMetadata(
  product: Product,
  settings?: Partial<SiteSettings> | null
): Metadata {
  const brand = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;

  // Title: product.seoTitle override > `{product.name} | {brand}`
  const title = product.seoTitle?.trim() || `${product.name} | ${brand}`;

  // Description: product.seoDescription > product.shortDescription > product.description
  const rawDesc =
    product.seoDescription?.trim() ||
    product.shortDescription?.trim() ||
    product.description?.trim() ||
    `Order handcrafted ${product.name} from ${brand}. Fresh artisanal brownies baked with pure chocolate.`;
  const description = truncateMetaDescription(rawDesc);

  const canonicalUrl = product.canonicalUrl
    ? generateCanonicalUrl(product.canonicalUrl, baseUrl)
    : generateCanonicalUrl(`/brownies/${product.slug}`, baseUrl);

  const ogImage = product.ogImage || product.image || settings?.defaultOgImage || DEFAULT_OG_IMAGE;

  const customKeywords = product.seoKeywords ? cleanKeywords(product.seoKeywords) : [];
  const flavourKeywords = product.flavours || [];
  const weightKeywords = product.weights || [];

  const allowIndex = !product.noindex && product.active;

  return {
    title,
    description,
    keywords: cleanKeywords([
      ...DEFAULT_KEYWORDS,
      product.name,
      product.categoryName || "",
      ...flavourKeywords,
      ...weightKeywords,
      ...customKeywords,
    ]),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: product.ogTitle?.trim() || title,
      description: product.ogDescription?.trim() || description,
      url: canonicalUrl,
      siteName: brand,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 800,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.ogTitle?.trim() || title,
      description: product.ogDescription?.trim() || description,
      images: [ogImage],
    },
    robots: {
      index: allowIndex,
      follow: true,
    },
  };
}

/**
 * Generate Dynamic Category Metadata
 */
export function generateCategoryMetadata(
  category: Category,
  settings?: Partial<SiteSettings> | null
): Metadata {
  const brand = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;
  const title = `${category.name} Brownies | ${brand}`;

  const rawDesc =
    category.description?.trim() ||
    `Explore handcrafted ${category.name.toLowerCase()} brownies from ${brand}. Baked fresh with pure couverture chocolate.`;
  const description = truncateMetaDescription(rawDesc);

  const canonicalUrl = generateCanonicalUrl(`/brownies/${category.slug}`, baseUrl);
  const ogImage = settings?.defaultOgImage || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    keywords: cleanKeywords([
      ...DEFAULT_KEYWORDS,
      category.name,
      `${category.name} brownies`,
    ]),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: brand,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${category.name} - ${brand}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: category.active !== false,
      follow: true,
    },
  };
}

/**
 * Generate Dynamic Promotional Offer Metadata
 */
export function generateOfferMetadata(
  offer: Offer,
  settings?: Partial<SiteSettings> | null
): Metadata {
  const brand = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;

  const safeOfferTitle = offer.title?.trim() || "Special Brownie Offer";
  const title = offer.seoTitle?.trim() || `${safeOfferTitle} | ${brand}`;
  const rawDesc =
    offer.seoDescription?.trim() ||
    offer.shortDescription?.trim() ||
    offer.description?.trim() ||
    `Limited-time offer: ${safeOfferTitle} from ${brand}. Enquire on WhatsApp.`;
  const description = truncateMetaDescription(rawDesc);

  const canonicalUrl = offer.canonicalUrl
    ? generateCanonicalUrl(offer.canonicalUrl, baseUrl)
    : generateCanonicalUrl(`/offers/${offer.slug}`, baseUrl);

  const ogImage = offer.ogImage || offer.bannerImage || settings?.defaultOgImage || DEFAULT_OG_IMAGE;

  // Only active offers are indexed; drafts/inactive/expired have noindex
  const isLive = offer.active;
  const allowIndex = !offer.noindex && isLive;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: offer.ogTitle?.trim() || title,
      description: offer.ogDescription?.trim() || description,
      url: canonicalUrl,
      siteName: brand,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: offer.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: offer.ogTitle?.trim() || title,
      description: offer.ogDescription?.trim() || description,
      images: [ogImage],
    },
    robots: {
      index: allowIndex,
      follow: true,
    },
  };
}
