import { NextRequest } from "next/server";
import { z } from "zod";

export const AUTH_MAX_JSON_BYTES = 8 * 1024; // 8 KB
export const DEFAULT_MAX_JSON_BYTES = 64 * 1024; // 64 KB
export const HOMEPAGE_MAX_JSON_BYTES = 256 * 1024; // 256 KB
export const MEDIA_URL_MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB (allows bounded raster data URIs)

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export type PaginationParseResult =
  | { ok: true; data: PaginationParams }
  | { ok: false; error: string };

/**
 * Validates `page` and `limit` query parameters with strict positive integer bounds.
 */
export function parsePaginationParams(
  searchParams: URLSearchParams,
  defaultLimit: number = 50,
  maxLimit: number = 100
): PaginationParseResult {
  const rawPage = searchParams.get("page");
  const rawLimit = searchParams.get("limit");

  let page = 1;
  if (rawPage !== null && rawPage !== "") {
    if (!/^\d+$/.test(rawPage)) {
      return { ok: false, error: "Invalid 'page' parameter. Must be a positive integer." };
    }
    page = Number.parseInt(rawPage, 10);
    if (!Number.isSafeInteger(page) || page < 1 || page > 10_000) {
      return { ok: false, error: "Invalid 'page' parameter. Must be between 1 and 10000." };
    }
  }

  let limit = defaultLimit;
  if (rawLimit !== null && rawLimit !== "") {
    if (!/^\d+$/.test(rawLimit)) {
      return { ok: false, error: "Invalid 'limit' parameter. Must be a positive integer." };
    }
    limit = Number.parseInt(rawLimit, 10);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > maxLimit) {
      return {
        ok: false,
        error: `Invalid 'limit' parameter. Must be between 1 and ${maxLimit}.`,
      };
    }
  }

  return {
    ok: true,
    data: {
      page,
      limit,
      offset: (page - 1) * limit,
    },
  };
}

export type BoundedJsonResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; error: string };

/**
 * Reads and parses a JSON request body with a strict streaming byte size limit.
 * Enforces limits during stream consumption (handles chunked bodies without Content-Length)
 * and cleans up/cancels the stream reader immediately when exceeded.
 */
export async function readBoundedJson(
  req: NextRequest,
  maxBytes: number = DEFAULT_MAX_JSON_BYTES
): Promise<BoundedJsonResult> {
  const contentLength = req.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return { ok: false, status: 413, error: "Request body exceeds maximum allowed size." };
    }
  }

  let rawText = "";

  if (req.body && typeof req.body.getReader === "function") {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel().catch(() => {});
            return { ok: false, status: 413, error: "Request body exceeds maximum allowed size." };
          }
          chunks.push(value);
        }
      }
      rawText = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
    } catch {
      return { ok: false, status: 400, error: "Unable to read request body." };
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // Ignore if already released/closed
      }
    }
  } else {
    try {
      rawText = await req.text();
    } catch {
      return { ok: false, status: 400, error: "Unable to read request body." };
    }
    if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
      return { ok: false, status: 413, error: "Request body exceeds maximum allowed size." };
    }
  }

  if (!rawText.trim()) {
    return { ok: false, status: 400, error: "Request body must be valid JSON." };
  }

  try {
    const data = JSON.parse(rawText);
    return { ok: true, data };
  } catch {
    return { ok: false, status: 400, error: "Malformed JSON request body." };
  }
}

// Common identifier & slug schemas
export const ResourceIdSchema = z
  .string()
  .trim()
  .min(1, "Invalid resource ID")
  .max(100, "Resource ID too long")
  .regex(/^[a-zA-Z0-9_-]+$/, "Resource ID contains invalid characters");

export const SlugParamSchema = z
  .string()
  .trim()
  .min(1, "Invalid slug")
  .max(150, "Slug too long")
  .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens only");

// 0. POST /api/admin/auth
export const AdminLoginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(3, "Invalid email address")
      .max(120, "Email address too long")
      .email("Invalid email address")
      .transform((val) => val.toLowerCase()),
    password: z
      .string()
      .min(1, "Password is required")
      .max(200, "Password is too long"),
  })
  .strict();

export function maskEmailForLog(rawEmail?: string | null): string {
  if (!rawEmail || typeof rawEmail !== "string") return "unknown";
  const cleaned = rawEmail.trim().toLowerCase();
  const atIndex = cleaned.indexOf("@");
  if (atIndex <= 0 || atIndex === cleaned.length - 1) return "invalid-email";
  const local = cleaned.slice(0, atIndex);
  const domain = cleaned.slice(atIndex + 1, atIndex + 65);
  return `${local[0]}***@${domain}`;
}

// 1. POST /api/analytics
export const ALLOWED_ANALYTICS_EVENTS = [
  "page_view",
  "view_product",
  "click_whatsapp",
  "whatsapp_product_click",
  "whatsapp_customization_click",
  "whatsapp_offer_click",
  "whatsapp_general_click",
  "start_customization",
  "complete_customization",
  "customizer_open",
  "customizer_flavour_selected",
  "customizer_topping_selected",
  "customizer_preview_requested",
  "customizer_preview_success",
  "customizer_preview_failed",
  "customizer_whatsapp_clicked",
  "offer_click",
  "offer_whatsapp",
] as const;

const MetadataPrimitiveSchema = z.union([
  z.string().max(300),
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

export const AnalyticsPostSchema = z
  .object({
    eventName: z.enum(ALLOWED_ANALYTICS_EVENTS),
    productId: z.string().trim().max(100).optional().nullable(),
    offerId: z.string().trim().max(100).optional().nullable(),
    page: z.string().trim().max(300).optional().default("/"),
    source: z.string().trim().max(100).optional().nullable(),
    metadata: z
      .record(z.string().min(1).max(64), MetadataPrimitiveSchema)
      .refine((obj) => Object.keys(obj).length <= 20, "Too many metadata keys")
      .optional(),
  })
  .strict();

// 3. PUT /api/admin/products/[id] (explicit optional fields without .default() so partial updates never overwrite omitted fields)
const optionalSanitizedString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v.replace(/[<>]/g, "").trim() : undefined));

export const ProductUpdateSchema = z
  .object({
    id: z.string().max(100).optional(),
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100)
      .transform((v) => v.replace(/[<>]/g, "").trim())
      .optional(),
    slug: z
      .string()
      .min(2)
      .max(100)
      .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens only")
      .optional(),
    description: z
      .string()
      .max(3000)
      .transform((v) => v.replace(/[<>]/g, "").trim())
      .optional(),
    shortDescription: optionalSanitizedString(300),
    short_description: optionalSanitizedString(300),
    categoryId: z.string().max(50).optional(),
    categoryName: optionalSanitizedString(100),
    category: z.string().max(50).optional().nullable().transform((v) => v || undefined),
    image: z.string().max(1000).optional(),
    imageUrl: z.string().max(1000).optional().nullable().transform((v) => v || undefined),
    image_url: z.string().max(1000).optional().nullable().transform((v) => v || undefined),
    imageAlt: optionalSanitizedString(300),
    gallery: z.array(z.string().max(1000)).max(20).optional(),
    gallery_urls: z.array(z.string().max(1000)).max(20).optional(),
    price: z.number().positive().max(100000).optional().nullable().transform((v) => (v !== null ? v : undefined)),
    base_price: z.number().positive().max(100000).optional().nullable().transform((v) => (v !== null ? v : undefined)),
    sale_price: z.number().positive().max(100000).optional().nullable().transform((v) => (v !== null ? v : undefined)),
    priceLabel: z.string().max(50).optional(),
    weights: z.array(z.string().max(50)).max(20).optional(),
    weightOptions: z.array(z.string().max(50)).max(20).optional(),
    variants: z
      .array(
        z
          .object({
            id: z.string().max(100).optional(),
            productId: z.string().max(100).optional(),
            weight: z.string().max(50),
            price: z.number().nullable().optional(),
            priceLabel: z.string().max(50).optional(),
            available: z.boolean().optional().default(true),
            sortOrder: z.number().int().min(0).max(1000).optional().default(1),
          })
          .strict()
      )
      .max(20)
      .optional(),
    flavours: z.array(z.string().max(80)).max(20).optional(),
    flavourNotes: z.array(z.string().max(80)).max(20).optional(),
    ingredients: z.array(z.string().max(120)).max(50).optional(),
    allergens: z.array(z.string().max(120)).max(30).optional(),
    egglessAvailable: z.boolean().optional(),
    egglessOption: z.boolean().optional(),
    eggless_only: z.boolean().optional(),
    customizable: z.boolean().optional(),
    featured: z.boolean().optional(),
    is_featured: z.boolean().optional(),
    bestseller: z.boolean().optional(),
    is_bestseller: z.boolean().optional(),
    newLaunch: z.boolean().optional(),
    is_new_launch: z.boolean().optional(),
    active: z.boolean().optional(),
    is_available: z.boolean().optional(),
    sortOrder: z.number().int().nonnegative().max(10000).optional(),
    serving_size: optionalSanitizedString(100),
    shelf_life_days: z.number().int().nonnegative().max(365).optional().nullable().transform((v) => (v !== null ? v : undefined)),
    storage_instructions: optionalSanitizedString(500),
    seoTitle: optionalSanitizedString(150),
    seoDescription: optionalSanitizedString(300),
    seoKeywords: optionalSanitizedString(300),
    ogTitle: optionalSanitizedString(150),
    ogDescription: optionalSanitizedString(300),
    ogImage: optionalSanitizedString(1000),
    canonicalUrl: optionalSanitizedString(500),
    noindex: z.boolean().optional(),
    createdAt: z.string().max(100).optional(),
    updatedAt: z.string().max(100).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one product field must be provided",
  });

// 4. PUT /api/admin/categories/[id] (explicit optional fields without .default())
export const CategoryUpdateSchema = z
  .object({
    id: z.string().max(100).optional(),
    name: z
      .string()
      .min(2)
      .max(80)
      .transform((v) => v.replace(/[<>]/g, "").trim())
      .optional(),
    slug: z
      .string()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens only")
      .optional(),
    description: optionalSanitizedString(500),
    sortOrder: z.number().int().nonnegative().max(10000).optional(),
    active: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one category field must be provided",
  });

// 5. PUT /api/admin/settings
export const SiteSettingsUpdateSchema = z
  .object({
    brandName: z.string().trim().min(1).max(120).optional(),
    tagline: z.string().trim().max(200).optional(),
    phone: z.string().trim().max(30).optional(),
    phoneDisplay: z.string().trim().max(40).optional(),
    whatsappNumber: z.string().trim().max(30).optional(),
    instagramHandle: z.string().trim().max(80).optional(),
    instagramUrl: z.string().trim().max(300).optional(),
    email: z.string().trim().max(120).optional(),
    address: z.string().trim().max(300).optional(),
    operatingHours: z.string().trim().max(150).optional(),
    preorderNotice: z.string().trim().max(300).optional(),
    locationNote: z.string().trim().max(200).optional(),
    timezone: z.string().trim().max(80).optional(),
    logoUrl: z.string().trim().max(1000).optional(),
    mobileLogoUrl: z.string().trim().max(1000).optional(),
    faviconUrl: z.string().trim().max(1000).optional(),
    seoTitle: z.string().trim().max(200).optional(),
    seoDescription: z.string().trim().max(500).optional(),
    updatedAt: z.string().trim().max(100).optional(),
    defaultOgImage: z.string().trim().max(1000).optional(),
    siteKeywords: z.string().trim().max(500).optional(),
    twitterCard: z.enum(["summary", "summary_large_image"]).optional(),
    googleVerification: z.string().trim().max(200).optional(),
    robotsNoIndex: z.boolean().optional(),
    robotsNoFollow: z.boolean().optional(),
    canonicalBaseUrl: z.string().trim().max(300).optional(),
    homepageTitle: z.string().trim().max(200).optional(),
    homepageDescription: z.string().trim().max(500).optional(),
    aboutTitle: z.string().trim().max(200).optional(),
    aboutDescription: z.string().trim().max(500).optional(),
    contactTitle: z.string().trim().max(200).optional(),
    contactDescription: z.string().trim().max(500).optional(),
    customizeTitle: z.string().trim().max(200).optional(),
    customizeDescription: z.string().trim().max(500).optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    postalCode: z.string().trim().max(20).optional(),
    country: z.string().trim().max(100).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one setting field must be provided",
  });

// 6. PUT /api/admin/homepage
const HeroSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    badgeText: z.string().max(150).optional(),
    heading: z.string().max(200),
    description: z.string().max(1000),
    primaryCtaText: z.string().max(80),
    primaryCtaLink: z.string().max(300),
    secondaryCtaText: z.string().max(80),
    secondaryCtaLink: z.string().max(300),
    image: z.string().max(1000),
    imageAlt: z.string().max(300),
  })
  .strict();

const SignatureSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    eyebrow: z.string().max(120).optional(),
    title: z.string().max(200),
    description: z.string().max(1000),
    productIds: z.array(z.string().max(100)).max(24),
  })
  .strict();

const CollectionSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    eyebrow: z.string().max(120).optional(),
    title: z.string().max(200),
    description: z.string().max(1000),
  })
  .strict();

const CustomizationSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    title: z.string().max(200),
    description: z.string().max(1000),
    ctaText: z.string().max(80),
    ctaLink: z.string().max(300),
    image: z.string().max(1000),
    imageAlt: z.string().max(300),
    noticeText: z.string().max(300).optional(),
  })
  .strict();

const OccasionsSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    eyebrow: z.string().max(120).optional(),
    title: z.string().max(200),
    description: z.string().max(1000),
    items: z
      .array(
        z
          .object({
            id: z.string().max(100),
            title: z.string().max(150),
            subtitle: z.string().max(200),
            description: z.string().max(600),
            image: z.string().max(1000),
            link: z.string().max(300),
            active: z.boolean(),
            sortOrder: z.number().int().min(0).max(100),
          })
          .strict()
      )
      .max(20),
  })
  .strict();

const WhyUsSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    eyebrow: z.string().max(120).optional(),
    title: z.string().max(200),
    description: z.string().max(1000),
    items: z
      .array(
        z
          .object({
            id: z.string().max(100),
            title: z.string().max(150),
            subtitle: z.string().max(200).optional(),
            description: z.string().max(600),
            active: z.boolean(),
            sortOrder: z.number().int().min(0).max(100),
          })
          .strict()
      )
      .max(20),
  })
  .strict();

const BrandStorySectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    tagline: z.string().max(150).optional(),
    title: z.string().max(200),
    paragraphs: z.array(z.string().max(2000)).max(10),
    image: z.string().max(1000),
    imageAlt: z.string().max(300),
  })
  .strict();

const OfferSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    headingOverride: z.string().max(200).optional(),
    descriptionOverride: z.string().max(600).optional(),
  })
  .strict();

const InstagramSectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    eyebrow: z.string().max(120).optional(),
    title: z.string().max(200),
    description: z.string().max(1000),
    items: z
      .array(
        z
          .object({
            id: z.string().max(100),
            image: z.string().max(1000),
            alt: z.string().max(300),
            caption: z.string().max(500).optional(),
            postUrl: z.string().max(500).optional(),
            active: z.boolean(),
            sortOrder: z.number().int().min(0).max(100),
          })
          .strict()
      )
      .max(24),
  })
  .strict();

const WhatsAppCTASectionSchema = z
  .object({
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100),
    badgeText: z.string().max(120).optional(),
    title: z.string().max(200),
    description: z.string().max(1000),
    ctaText: z.string().max(80),
  })
  .strict();

export const HomepageUpdateSchema = z
  .object({
    hero: HeroSectionSchema.optional(),
    signature: SignatureSectionSchema.optional(),
    collection: CollectionSectionSchema.optional(),
    customization: CustomizationSectionSchema.optional(),
    occasions: OccasionsSectionSchema.optional(),
    whyUs: WhyUsSectionSchema.optional(),
    story: BrandStorySectionSchema.optional(),
    offer: OfferSectionSchema.optional(),
    instagram: InstagramSectionSchema.optional(),
    whatsappCta: WhatsAppCTASectionSchema.optional(),
    updatedAt: z.string().max(100).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one homepage section must be provided",
  });

// 7. POST / PUT /api/admin/customization
const ToppingCreateSchema = z
  .object({
    id: ResourceIdSchema.optional(),
    name: z.string().trim().min(1).max(120),
    slug: z.string().trim().max(120).optional(),
    description: z.string().trim().max(500).optional().default(""),
    category: z.enum(["nuts", "crunch", "drizzle", "spread", "decoration"]).optional().default("crunch"),
    image: z.string().trim().max(1000).optional().default(""),
    previewLayerUrl: z.string().trim().max(1000).optional(),
    compatibleStyles: z.array(z.string().max(80)).max(20).optional(),
    recommendedFlavourIds: z.array(z.string().max(80)).max(20).optional(),
    priceAdjustment: z.number().min(0).max(50000).optional().nullable(),
    sortOrder: z.number().int().min(0).max(1000).optional(),
    active: z.boolean().optional().default(true),
  })
  .strict();

const ToppingUpdateFieldsSchema = ToppingCreateSchema.partial()
  .omit({ id: true })
  .strict();

const FlavourCreateSchema = z
  .object({
    id: ResourceIdSchema.optional(),
    name: z.string().trim().min(1).max(120),
    tagline: z.string().trim().max(200).optional(),
    description: z.string().trim().max(500).optional().default(""),
    tastingNotes: z.array(z.string().max(80)).max(20).optional(),
    image: z.string().trim().max(1000).optional(),
    previewLayerUrl: z.string().trim().max(1000).optional(),
    colorHint: z.string().trim().max(40).optional(),
    recommendedToppingIds: z.array(z.string().max(80)).max(20).optional(),
    isCustom: z.boolean().optional(),
    sortOrder: z.number().int().min(0).max(1000).optional(),
    active: z.boolean().optional().default(true),
    category: z.string().trim().max(60).optional(),
    priceAdjustment: z.number().min(0).max(50000).optional().nullable(),
  })
  .strict();

const FlavourUpdateFieldsSchema = FlavourCreateSchema.partial()
  .omit({ id: true })
  .strict();

const StyleUpdateFieldsSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    tagline: z.string().trim().max(200).optional(),
    description: z.string().trim().max(500).optional(),
    image: z.string().trim().max(1000).optional(),
    basePreviewImage: z.string().trim().max(1000).optional(),
    aspectRatio: z.string().trim().max(40).optional(),
    supportedWeights: z.array(z.string().max(80)).max(20).optional(),
    supportsEggless: z.boolean().optional(),
    supportsLetters: z.boolean().optional(),
    supportsNumbers: z.boolean().optional(),
    supportsMultipleFlavours: z.boolean().optional(),
    supportsQuantity: z.boolean().optional(),
    minQuantity: z.number().int().min(1).max(100).optional(),
    sortOrder: z.number().int().min(0).max(1000).optional(),
    active: z.boolean().optional(),
  })
  .strict();

export const CustomizationPostSchema = z.union([
  z.object({ action: z.literal("toggle_topping"), id: ResourceIdSchema, active: z.boolean() }).strict(),
  z.object({ action: z.literal("update_topping"), id: ResourceIdSchema, updates: ToppingUpdateFieldsSchema }).strict(),
  z.object({ action: z.literal("create_topping"), data: ToppingCreateSchema }).strict(),
  z.object({ action: z.literal("toggle_flavour"), id: ResourceIdSchema, active: z.boolean() }).strict(),
  z.object({ action: z.literal("update_flavour"), id: ResourceIdSchema, updates: FlavourUpdateFieldsSchema }).strict(),
  z.object({ action: z.literal("create_flavour"), data: FlavourCreateSchema }).strict(),
  z.object({ action: z.literal("toggle_style"), id: ResourceIdSchema, active: z.boolean() }).strict(),
  z.object({ type: z.literal("flavour"), data: FlavourCreateSchema }).strict(),
  z.object({ type: z.literal("topping"), data: ToppingCreateSchema }).strict(),
]);

export const CustomizationPutSchema = z.union([
  z.object({ type: z.literal("flavour"), id: ResourceIdSchema, updates: FlavourUpdateFieldsSchema }).strict(),
  z.object({ type: z.literal("topping"), id: ResourceIdSchema, updates: ToppingUpdateFieldsSchema }).strict(),
  z.object({ type: z.literal("style"), id: ResourceIdSchema, updates: StyleUpdateFieldsSchema }).strict(),
]);

// 8. Media schemas (POST /api/admin/media & PUT /api/admin/media/[id])
export const MediaCategorySchema = z.enum([
  "logo",
  "hero",
  "product",
  "products",
  "offer",
  "offers",
  "instagram",
  "homepage",
  "about",
  "branding",
  "general",
  "other",
]);

function isDisallowedPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").trim();
  if (!host) return true;

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "::"
  ) {
    return true;
  }

  // Reject single-integer or hex-encoded IPv4 obfuscation (e.g., 2130706433 or 0x7f000001)
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) {
    return true;
  }

  // IPv4 private/loopback/link-local/CGNAT ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map(Number);
    if (octets.some((o) => o < 0 || o > 255)) return true;
    const [a, b] = octets;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  // IPv6 private/link-local/mapped IPv4 ranges
  if (
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80:") ||
    host.startsWith("::ffff:127.") ||
    host.startsWith("::ffff:10.") ||
    host.startsWith("::ffff:192.168.") ||
    host.startsWith("::ffff:169.254.")
  ) {
    return true;
  }

  return false;
}

const RASTER_DATA_URI_REGEX = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_REMOTE_MEDIA_URL_LENGTH = 2000;
const MAX_DATA_MEDIA_URI_LENGTH = 1_500_000;

export const MediaUrlSchema = z
  .object({
    url: z.string().trim().min(1, "Image URL is required").max(MAX_DATA_MEDIA_URI_LENGTH),
    fileName: z.string().trim().min(1, "File name is required").max(200),
    category: MediaCategorySchema.optional().default("other"),
    altText: z.string().trim().max(300).optional().default(""),
    title: z.string().trim().max(200).optional().default(""),
  })
  .strict()
  .superRefine((data, ctx) => {
    const rawUrl = data.url;
    if (rawUrl.toLowerCase().startsWith("data:")) {
      if (!RASTER_DATA_URI_REGEX.test(rawUrl)) {
        ctx.addIssue({
          code: "custom",
          path: ["url"],
          message: "Only base64 raster data URIs (JPEG, PNG, WEBP, GIF) are permitted; SVG data URIs are rejected.",
        });
      }
      return;
    }

    if (rawUrl.length > MAX_REMOTE_MEDIA_URL_LENGTH) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Remote media URL exceeds maximum length.",
      });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Invalid image URL syntax.",
      });
      return;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Only HTTP and HTTPS image URLs are allowed.",
      });
      return;
    }

    if (parsed.username || parsed.password) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "URLs with embedded credentials are not allowed.",
      });
      return;
    }

    if (isDisallowedPrivateOrLoopbackHost(parsed.hostname)) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Private, loopback, and local network image URLs are not allowed.",
      });
    }
  });

export const MediaUpdateSchema = z
  .object({
    altText: z.string().trim().max(300).optional(),
    title: z.string().trim().max(200).optional(),
    category: MediaCategorySchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one media field must be provided",
  });

// 9. PUT /api/admin/enquiries/[id]
export const EnquiryUpdateSchema = z
  .object({
    status: z
      .enum(["new", "contacted", "interested", "confirmed", "completed", "cancelled"])
      .optional(),
    admin_notes: z.string().trim().max(2000).optional().nullable(),
  })
  .strict()
  .refine((data) => data.status !== undefined || data.admin_notes !== undefined, {
    message: "Status or admin_notes must be provided",
  });

// 10. GET /api/admin/analytics query parameters
export const AnalyticsQuerySchema = z
  .object({
    preset: z
      .enum([
        "today",
        "yesterday",
        "last_7_days",
        "last_30_days",
        "this_month",
        "all_time",
        "custom",
      ])
      .default("last_30_days"),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "startDate must be YYYY-MM-DD")
      .optional(),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "endDate must be YYYY-MM-DD")
      .optional(),
  })
  .refine(
    (q) => {
      if (q.startDate && q.endDate) {
        return q.startDate <= q.endDate;
      }
      return true;
    },
    { message: "startDate cannot be after endDate" }
  );
