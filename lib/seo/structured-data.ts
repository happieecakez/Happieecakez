import { SiteSettings } from "@/types/settings";
import { Product } from "@/types/product";
import {
  BRAND_NAME,
  BRAND_PHONE,
  BRAND_INSTAGRAM_URL,
  DEFAULT_SITE_URL,
} from "./constants";
import { generateCanonicalUrl, sanitizeJsonLd } from "./helpers";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Generate Schema.org BreadcrumbList JSON-LD
 */
export function generateBreadcrumbSchema(
  items: BreadcrumbItem[],
  baseUrl?: string
) {
  const base = baseUrl || DEFAULT_SITE_URL;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: generateCanonicalUrl(item.url, base),
    })),
  };

  return sanitizeJsonLd(schema);
}

/**
 * Generate Schema.org Product JSON-LD
 * Strictly authentic data only:
 * - Genuine price when available; priceSpecification 'Price on enquiry' when unpriced
 * - ZERO fake ratings, ZERO fake reviews, ZERO invented claims
 */
export function generateProductSchema(
  product: Product,
  settings?: Partial<SiteSettings> | null
) {
  const brandName = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;
  const canonicalUrl = product.canonicalUrl
    ? generateCanonicalUrl(product.canonicalUrl, baseUrl)
    : generateCanonicalUrl(`/brownies/${product.slug}`, baseUrl);

  const images = product.gallery && product.gallery.length > 0
    ? product.gallery
    : product.image
    ? [product.image]
    : [];

  const hasGenuinePrice =
    product.price !== null &&
    product.price !== undefined &&
    typeof product.price === "number" &&
    product.price > 0;

  const offersObject = hasGenuinePrice
    ? {
        "@type": "Offer",
        priceCurrency: "INR",
        price: product.price,
        priceValidUntil: "2027-12-31",
        availability: product.active ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: canonicalUrl,
      }
    : {
        "@type": "Offer",
        priceSpecification: {
          "@type": "PriceSpecification",
          description: product.priceLabel || "Price on enquiry",
        },
        availability: product.active ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: canonicalUrl,
      };

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    image: images.length > 0 ? images : undefined,
    category: product.categoryName || product.category || "Brownies",
    brand: {
      "@type": "Brand",
      name: brandName,
    },
    offers: offersObject,
    url: canonicalUrl,
  };

  return sanitizeJsonLd(schema);
}

/**
 * Generate Schema.org Organization / Bakery JSON-LD
 */
export function generateOrganizationSchema(
  settings?: Partial<SiteSettings> | null
) {
  const brandName = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;
  const phone = settings?.whatsappNumber || settings?.phone || BRAND_PHONE;
  const instagram = settings?.instagramUrl || BRAND_INSTAGRAM_URL;

  const sameAs: string[] = [];
  if (instagram) sameAs.push(instagram);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: brandName,
    url: baseUrl,
    logo: settings?.logoUrl || undefined,
    telephone: phone ? `+91${phone.replace(/\D/g, "").slice(-10)}` : undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };

  return sanitizeJsonLd(schema);
}

/**
 * Generate Schema.org LocalBusiness JSON-LD dynamically from Admin Settings.
 * STRICT POLICY:
 * If location fields (city, state, street, postal code, geo) are absent:
 * KEEP THEM ABSENT. Do NOT fabricate fake coordinates or addresses!
 */
export function generateLocalBusinessSchema(
  settings?: Partial<SiteSettings> | null
) {
  const brandName = settings?.brandName || BRAND_NAME;
  const baseUrl = settings?.canonicalBaseUrl || DEFAULT_SITE_URL;
  const phone = settings?.whatsappNumber || settings?.phone || BRAND_PHONE;
  const instagram = settings?.instagramUrl || BRAND_INSTAGRAM_URL;

  const sameAs: string[] = [];
  if (instagram) sameAs.push(instagram);

  // Check if genuine address information exists
  const hasAddress =
    Boolean(settings?.address) ||
    Boolean(settings?.city) ||
    Boolean(settings?.postalCode);

  let addressObj: Record<string, unknown> | undefined = undefined;
  if (hasAddress) {
    addressObj = {
      "@type": "PostalAddress",
      streetAddress: settings?.address || undefined,
      addressLocality: settings?.city || undefined,
      addressRegion: settings?.state || undefined,
      postalCode: settings?.postalCode || undefined,
      addressCountry: settings?.country || "IN",
    };
  }

  const schema = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: brandName,
    url: baseUrl,
    logo: settings?.logoUrl || undefined,
    image: settings?.logoUrl || undefined,
    telephone: phone ? `+91${phone.replace(/\D/g, "").slice(-10)}` : undefined,
    address: addressObj,
    openingHours: settings?.operatingHours || undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    servesCuisine: "Artisanal Brownies & Confectionery",
  };

  return sanitizeJsonLd(schema);
}

/**
 * Generate Schema.org FAQPage JSON-LD
 * STRICT POLICY: Only for visible FAQs on the page.
 */
export function generateFAQSchema(faqs: { q: string; a: string }[]) {
  if (!faqs || faqs.length === 0) return undefined;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return sanitizeJsonLd(schema);
}
