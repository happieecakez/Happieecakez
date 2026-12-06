import { z } from 'zod';

/**
 * Basic XSS / HTML sanitization helper
 * Strips HTML tags and harmful characters
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '') // remove HTML angle brackets
    .trim();
}

/**
 * Sanitize object properties recursively (strings only)
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  if (!obj || typeof obj !== 'object') return obj;
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (typeof val === 'string') {
      result[key] = sanitizeString(val);
    } else if (val && typeof val === 'object' && !Array.isArray(val)) {
      result[key] = sanitizeObject(val as Record<string, unknown>);
    } else {
      result[key] = val;
    }
  }
  return result as T;
}

const CustomizationPrimitiveSchema = z.union([
  z.string().max(500).transform(sanitizeString),
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

const CustomizationValueSchema = z.union([
  CustomizationPrimitiveSchema,
  z.array(CustomizationPrimitiveSchema).max(30),
  z
    .record(z.string().min(1).max(64), CustomizationPrimitiveSchema)
    .refine((obj) => Object.keys(obj).length <= 20, "Too many nested keys"),
]);

export const CustomizationDataSchema = z
  .record(
    z.string().min(1).max(64),
    z.union([
      CustomizationValueSchema,
      z.array(
        z.union([
          CustomizationPrimitiveSchema,
          z
            .record(z.string().min(1).max(64), CustomizationPrimitiveSchema)
            .refine((obj) => Object.keys(obj).length <= 15, "Too many nested keys"),
        ])
      ).max(30),
    ])
  )
  .refine((obj) => Object.keys(obj).length <= 30, "Too many customization fields")
  .refine((obj) => JSON.stringify(obj).length <= 16384, "Customization data too large");
// ==========================================
export const enquirySchema = z.object({
  id: z.string().optional(),
  customer_name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .transform(sanitizeString)
    .optional()
    .nullable(),
  phone: z
    .string()
    .max(25)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizeString(v) : undefined)),
  customer_phone: z
    .string()
    .max(25)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizeString(v) : undefined)),
  email: z
    .string()
    .email('Invalid email')
    .max(120)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizeString(v) : undefined)),
  customer_address: z
    .string()
    .max(300, 'Address cannot exceed 300 characters')
    .optional()
    .nullable()
    .transform((val) => (val ? sanitizeString(val) : undefined)),
  product_id: z.string().max(100).optional().nullable().transform((v) => v || undefined),
  product_name: z
    .string()
    .max(150)
    .optional()
    .nullable()
    .transform((v) => (v ? sanitizeString(v) : undefined)),
  enquiry_type: z.string().max(50).default('general'),
  quantity: z
    .number()
    .int('Quantity must be an integer')
    .min(1)
    .max(100)
    .default(1)
    .optional(),
  total_price: z
    .number()
    .nonnegative()
    .max(100000)
    .optional()
    .nullable(),
  offer_id: z.string().max(100).optional().nullable().transform((v) => v || undefined),
  offer_name: z.string().max(150).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  customization_data: CustomizationDataSchema.optional().nullable(),
  customization_details: CustomizationDataSchema.optional().nullable(),
  message: z.string().max(3000).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  preferred_date: z.string().max(50).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  delivery_type: z.enum(['delivery', 'pickup']).default('delivery').optional(),
  delivery_date: z.string().max(50).optional().nullable().transform((v) => v || undefined),
  delivery_time_slot: z.string().max(50).optional().nullable().transform((v) => v || undefined),
  pincode: z.string().max(10).optional().nullable().transform((v) => v || undefined),
  source: z.string().max(50).default('website').optional(),
  source_page: z.string().max(100).default('website').optional(),
  utm_source: z.string().max(100).optional().nullable().transform((v) => v || undefined),
  utm_medium: z.string().max(100).optional().nullable().transform((v) => v || undefined),
  utm_campaign: z.string().max(100).optional().nullable().transform((v) => v || undefined),
  hp_field: z.string().optional().nullable(),
  honeypot: z.string().optional().nullable(),
  _submit_time: z.unknown().optional().nullable(),
});

export const EnquiryInputSchema = enquirySchema;
export type EnquiryInput = z.infer<typeof enquirySchema>;

// ==========================================
// 2. ADMIN PRODUCT VALIDATION SCHEMA
// ==========================================
export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).transform(sanitizeString),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  description: z.string().max(3000).transform(sanitizeString),
  shortDescription: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  short_description: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  categoryId: z.string().max(50).optional().default('classic'),
  categoryName: z.string().max(100).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  category: z.string().max(50).optional().nullable().transform((v) => v || undefined),
  image: z.string().max(1000).optional().default('/images/brownies/classic-fudge.jpg'),
  imageUrl: z.string().max(1000).optional().nullable().transform((v) => v || undefined),
  image_url: z.string().max(1000).optional().nullable().transform((v) => v || undefined),
  gallery: z.array(z.string()).optional().default([]),
  gallery_urls: z.array(z.string()).optional().default([]),
  price: z.number().positive().max(100000).optional().nullable().transform((v) => (v !== null ? v : undefined)),
  base_price: z.number().positive().max(100000).optional().nullable().transform((v) => (v !== null ? v : undefined)),
  sale_price: z.number().positive().max(100000).optional().nullable().transform((v) => (v !== null ? v : undefined)),
  priceLabel: z.string().max(50).optional().default('Price on enquiry'),
  weights: z.array(z.string()).optional().default(['500g', '1kg']),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        productId: z.string().optional(),
        weight: z.string(),
        price: z.number().nullable().optional(),
        priceLabel: z.string().optional(),
        available: z.boolean().optional().default(true),
        sortOrder: z.number().optional().default(1),
      })
    )
    .optional(),
  flavours: z.array(z.string()).optional().default([]),
  egglessAvailable: z.boolean().optional().default(true),
  eggless_only: z.boolean().optional().default(true),
  customizable: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
  is_featured: z.boolean().optional().default(false),
  is_bestseller: z.boolean().optional().default(false),
  is_new_launch: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  is_available: z.boolean().optional().default(true),
  sortOrder: z.number().int().nonnegative().optional().default(1),
  serving_size: z.string().max(100).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  shelf_life_days: z.number().int().nonnegative().optional().nullable().transform((v) => (v !== null ? v : undefined)),
  storage_instructions: z.string().max(500).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  seoTitle: z.string().max(150).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  seoDescription: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  seoKeywords: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  ogTitle: z.string().max(150).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  ogDescription: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  ogImage: z.string().max(1000).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  canonicalUrl: z.string().max(500).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  noindex: z.boolean().optional().default(false),
});

export const ProductInputSchema = productSchema;
export type ProductInput = z.infer<typeof productSchema>;

// ==========================================
// 3. ADMIN OFFER VALIDATION SCHEMA
// ==========================================
export const offerSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2).max(150).transform(sanitizeString),
  slug: z.string().min(2).max(150).optional(),
  description: z.string().max(2000).transform(sanitizeString),
  shortDescription: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : null)),
  offerType: z.enum(['percentage', 'fixed', 'free_shipping', 'bundle', 'custom', 'enquiry_only']).default('percentage'),
  discountType: z.enum(['percentage', 'fixed', 'none']).optional().nullable(),
  discountValue: z.number().nonnegative().max(100000).optional().nullable(),
  bannerImage: z.string().max(1000).optional().nullable(),
  startAt: z.string().optional().nullable(),
  endAt: z.string().optional().nullable(),
  active: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  sortOrder: z.number().int().nonnegative().optional().default(1),
  appliesToAll: z.boolean().optional().default(true),
  applicableProductIds: z.array(z.string()).optional().default([]),
  seoTitle: z.string().max(150).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  seoDescription: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  ogTitle: z.string().max(150).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  ogDescription: z.string().max(300).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  ogImage: z.string().max(1000).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  canonicalUrl: z.string().max(500).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  noindex: z.boolean().optional().default(false),
});

export const OfferInputSchema = offerSchema;
export type OfferInput = z.infer<typeof offerSchema>;

// ==========================================
// 4. ADMIN CATEGORY VALIDATION SCHEMA
// ==========================================
export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(80).transform(sanitizeString),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  description: z.string().max(500).optional().nullable().transform((v) => (v ? sanitizeString(v) : undefined)),
  sortOrder: z.number().int().nonnegative().optional().default(0),
  active: z.boolean().optional().default(true),
});

export const CategoryInputSchema = categorySchema;
export type CategoryInput = z.infer<typeof categorySchema>;
