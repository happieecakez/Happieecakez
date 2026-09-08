import { Product, Category } from "@/types/product";
import { Enquiry, EnquiryStatus } from "@/types/enquiry";
import { Offer, CreateOfferInput, OfferStatus } from "@/types/offer";
import { products as initialProducts } from "@/data/products";
import { categories as initialCategories } from "@/data/categories";
import { getSupabaseClient } from "@/lib/supabase/client";

/**
 * Global In-Memory Fallback Cache.
 * Preserves state during server lifespan when Supabase credentials are not yet supplied,
 * while automatically querying and persisting to Supabase PostgreSQL when available.
 */

// In Next.js dev/prod server, keep reference on globalThis to survive hot reloads
const globalStore = globalThis as unknown as {
  __happieeProducts?: Product[];
  __happieeCategories?: Category[];
  __happieeEnquiries?: Enquiry[];
  __happieeOffers?: Offer[];
  __happieeOfferProducts?: { offerId: string; productId: string }[];
};

if (!globalStore.__happieeProducts) {
  globalStore.__happieeProducts = [...initialProducts];
}

if (!globalStore.__happieeCategories) {
  globalStore.__happieeCategories = [...initialCategories];
}

if (!globalStore.__happieeEnquiries) {
  globalStore.__happieeEnquiries = [];
}

if (!globalStore.__happieeOffers) {
  globalStore.__happieeOffers = [
    {
      id: "weekend-brownie-box",
      title: "Weekend Brownie Box",
      slug: "weekend-brownie-box",
      shortDescription: "A little extra happiness for the weekend.",
      description: "Enjoy a special 10% discount on selected artisanal brownie boxes this weekend. Baked fresh in small batches.",
      offerType: "percentage",
      discountType: "percentage",
      discountValue: 10,
      bannerImage: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=80",
      startAt: null,
      endAt: null,
      active: true,
      featured: true,
      sortOrder: 1,
      appliesToAll: true,
      applicableProductIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

if (!globalStore.__happieeOfferProducts) {
  globalStore.__happieeOfferProducts = [];
}

// Helper to generate a clean URL slug
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ==========================================
// 1. PRODUCT CRUD OPERATIONS
// ==========================================

export async function getAdminProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map(mapSupabaseProductToModel);
    }
  }

  // Fallback memory store
  return [...(globalStore.__happieeProducts || [])].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminProductById(id: string): Promise<Product | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (!error && data) {
      return mapSupabaseProductToModel(data);
    }
  }

  const found = globalStore.__happieeProducts?.find((p) => p.id === id);
  return found || null;
}

export async function createAdminProduct(data: Partial<Product>): Promise<Product> {
  const id = data.id || slugify(data.name || "brownie") + "-" + Date.now().toString(36);
  const slug = data.slug ? slugify(data.slug) : slugify(data.name || "brownie");

  const newProduct: Product = {
    id,
    name: data.name || "Untitled Brownie",
    slug,
    description: data.description || "",
    shortDescription: data.shortDescription || "",
    categoryId: data.categoryId || "classic",
    categoryName: data.categoryName,
    image: data.image || "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80",
    gallery: data.gallery || [data.image || "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80"],
    price: data.price !== undefined ? data.price : null,
    priceLabel: data.priceLabel || "Price on enquiry",
    weights: data.weights || ["500g", "1kg"],
    flavours: data.flavours || [],
    egglessAvailable: data.egglessAvailable !== undefined ? data.egglessAvailable : true,
    customizable: data.customizable !== undefined ? data.customizable : false,
    featured: data.featured !== undefined ? data.featured : false,
    active: data.active !== undefined ? data.active : true,
    sortOrder: data.sortOrder !== undefined ? data.sortOrder : (globalStore.__happieeProducts?.length || 0) + 1,
    seoTitle: data.seoTitle ? data.seoTitle.trim() : undefined,
    seoDescription: data.seoDescription ? data.seoDescription.trim() : undefined,
    seoKeywords: data.seoKeywords ? data.seoKeywords.trim() : undefined,
    ogTitle: data.ogTitle ? data.ogTitle.trim() : undefined,
    ogDescription: data.ogDescription ? data.ogDescription.trim() : undefined,
    ogImage: data.ogImage ? data.ogImage.trim() : undefined,
    canonicalUrl: data.canonicalUrl ? data.canonicalUrl.trim() : undefined,
    noindex: data.noindex !== undefined ? Boolean(data.noindex) : false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("products").insert(mapModelToSupabaseProduct(newProduct));
  }

  globalStore.__happieeProducts = [newProduct, ...(globalStore.__happieeProducts || [])];
  return newProduct;
}

export async function updateAdminProduct(id: string, data: Partial<Product>): Promise<Product | null> {
  const existingIndex = globalStore.__happieeProducts?.findIndex((p) => p.id === id) ?? -1;
  if (existingIndex === -1) return null;

  const current = globalStore.__happieeProducts![existingIndex];
  const updated: Product = {
    ...current,
    ...data,
    slug: data.slug ? slugify(data.slug) : current.slug,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("products").update(mapModelToSupabaseProduct(updated)).eq("id", id);
  }

  globalStore.__happieeProducts![existingIndex] = updated;
  return updated;
}

export async function deleteAdminProduct(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("products").delete().eq("id", id);
  }

  globalStore.__happieeProducts = globalStore.__happieeProducts?.filter((p) => p.id !== id);
  return true;
}

export async function duplicateAdminProduct(id: string): Promise<Product | null> {
  const existing = await getAdminProductById(id);
  if (!existing) return null;

  const copyName = `${existing.name} (Copy)`;
  const copySlug = `${existing.slug}-copy-${Date.now().toString(36).slice(-4)}`;

  return createAdminProduct({
    ...existing,
    id: undefined,
    name: copyName,
    slug: copySlug,
    active: false, // Default inactive per prompt
    featured: false, // Default unfeatured per prompt
  });
}

// ==========================================
// 2. CATEGORY CRUD OPERATIONS
// ==========================================

export async function getAdminCategories(): Promise<Category[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (!error && data && data.length > 0) {
      return data;
    }
  }

  return [...(globalStore.__happieeCategories || [])].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function createAdminCategory(data: Partial<Category>): Promise<Category> {
  const id = data.id || slugify(data.name || "category");
  const newCat: Category = {
    id,
    slug: data.slug ? slugify(data.slug) : slugify(data.name || "category"),
    name: data.name || "New Category",
    description: data.description || "",
    sortOrder: data.sortOrder || (globalStore.__happieeCategories?.length || 0) + 1,
    active: data.active !== undefined ? data.active : true,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("categories").insert(newCat);
  }

  globalStore.__happieeCategories = [...(globalStore.__happieeCategories || []), newCat];
  return newCat;
}

export async function updateAdminCategory(id: string, data: Partial<Category>): Promise<Category | null> {
  const idx = globalStore.__happieeCategories?.findIndex((c) => c.id === id) ?? -1;
  if (idx === -1) return null;

  const current = globalStore.__happieeCategories![idx];
  const updated = { ...current, ...data };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("categories").update(updated).eq("id", id);
  }

  globalStore.__happieeCategories![idx] = updated;
  return updated;
}

export async function deleteAdminCategory(id: string): Promise<{ success: boolean; error?: string }> {
  // Category Safety Guard: check if products belong to this category
  const productsInCategory = globalStore.__happieeProducts?.filter((p) => p.categoryId === id);
  if (productsInCategory && productsInCategory.length > 0) {
    return {
      success: false,
      error: `Cannot delete: This category currently contains ${productsInCategory.length} brownies. Please reassign or deactivate them first.`,
    };
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("categories").delete().eq("id", id);
  }

  globalStore.__happieeCategories = globalStore.__happieeCategories?.filter((c) => c.id !== id);
  return { success: true };
}

// ==========================================
// 3. ENQUIRY CRM OPERATIONS
// ==========================================

export async function getAdminEnquiries(): Promise<Enquiry[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data;
    }
  }

  return [...(globalStore.__happieeEnquiries || [])];
}

export async function getAdminEnquiryById(id: string): Promise<Enquiry | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .eq("id", id)
      .single();

    if (!error && data) {
      return data;
    }
  }

  const found = globalStore.__happieeEnquiries?.find((e) => e.id === id);
  return found || null;
}

export async function updateAdminEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  adminNotes?: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const updatePayload: Record<string, unknown> = { status };
    if (adminNotes !== undefined) updatePayload.admin_notes = adminNotes;
    await supabase.from("enquiries").update(updatePayload).eq("id", id);
  }

  const idx = globalStore.__happieeEnquiries?.findIndex((e) => e.id === id) ?? -1;
  if (idx !== -1) {
    globalStore.__happieeEnquiries![idx].status = status;
    if (adminNotes !== undefined) {
      // Add admin_notes property
      (globalStore.__happieeEnquiries![idx] as unknown as { admin_notes: string }).admin_notes = adminNotes;
    }
  }

  return true;
}

export async function recordPublicEnquiry(data: Partial<Enquiry>): Promise<Enquiry> {
  const newEnquiry: Enquiry = {
    id: data.id || crypto.randomUUID(),
    created_at: data.created_at || new Date().toISOString(),
    customer_name: data.customer_name || null,
    phone: data.phone || null,
    email: data.email || null,
    enquiry_type: data.enquiry_type || "general",
    product_id: data.product_id || null,
    product_name: data.product_name || null,
    offer_id: data.offer_id || null,
    offer_name: data.offer_name || null,
    customization_data: data.customization_data || null,
    message: data.message || "",
    preferred_date: data.preferred_date || null,
    source_page: data.source_page || "website",
    utm_source: data.utm_source || null,
    utm_medium: data.utm_medium || null,
    utm_campaign: data.utm_campaign || null,
    status: (data.status as EnquiryStatus) || "new",
    admin_notes: data.admin_notes || null,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("enquiries").insert(newEnquiry);
  }

  globalStore.__happieeEnquiries = [newEnquiry, ...(globalStore.__happieeEnquiries || [])];
  return newEnquiry;
}

// ==========================================
// 4. OFFERS CRUD & TIMEZONE LOGIC (Phase 7)
// ==========================================

export function isOfferActive(offer: Offer, now: Date = new Date()): boolean {
  if (!offer.active) return false;
  if (offer.startAt && new Date(offer.startAt) > now) return false;
  if (offer.endAt && new Date(offer.endAt) < now) return false;
  return true;
}

export function getOfferStatus(offer: Offer, now: Date = new Date()): OfferStatus {
  if (!offer.active) return "inactive";
  if (offer.endAt && new Date(offer.endAt) < now) return "expired";
  if (offer.startAt && new Date(offer.startAt) > now) return "scheduled";
  return "active";
}

export async function getAdminOffers(): Promise<Offer[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data: offersData, error: offersError } = await supabase
      .from("offers")
      .select("*")
      .order("sort_order", { ascending: true });

    if (!offersError && offersData && offersData.length > 0) {
      const { data: relations } = await supabase.from("offer_products").select("*");
      return offersData.map((row) => {
        const prodIds = (relations || [])
          .filter((r: { offer_id: string; product_id: string }) => r.offer_id === row.id)
          .map((r: { product_id: string }) => r.product_id);
        return mapSupabaseOfferToModel(row, prodIds);
      });
    }
  }

  // Memory fallback
  return [...(globalStore.__happieeOffers || [])]
    .map((o) => {
      const prodIds = (globalStore.__happieeOfferProducts || [])
        .filter((r) => r.offerId === o.id)
        .map((r) => r.productId);
      return {
        ...o,
        applicableProductIds: o.applicableProductIds && o.applicableProductIds.length > 0 ? o.applicableProductIds : prodIds,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminOfferById(id: string): Promise<Offer | null> {
  const offers = await getAdminOffers();
  const found = offers.find((o) => o.id === id);
  return found || null;
}

export async function createAdminOffer(data: CreateOfferInput): Promise<Offer> {
  const id = slugify(data.title) + "-" + Date.now().toString(36).slice(-4);
  const slug = data.slug ? slugify(data.slug) : slugify(data.title);

  const newOffer: Offer = {
    id,
    title: data.title.trim(),
    slug,
    shortDescription: data.shortDescription ? data.shortDescription.trim() : null,
    description: data.description.trim(),
    offerType: data.offerType,
    discountType: data.discountType || (data.offerType === "percentage" ? "percentage" : data.offerType === "fixed" ? "fixed" : "none"),
    discountValue: data.discountValue !== undefined && data.discountValue !== null ? Number(data.discountValue) : null,
    bannerImage: data.bannerImage || null,
    startAt: data.startAt || null,
    endAt: data.endAt || null,
    active: data.active !== undefined ? data.active : true,
    featured: data.featured !== undefined ? data.featured : false,
    sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : (globalStore.__happieeOffers?.length || 0) + 1,
    appliesToAll: data.appliesToAll !== undefined ? data.appliesToAll : true,
    applicableProductIds: data.applicableProductIds || [],
    seoTitle: data.seoTitle ? data.seoTitle.trim() : undefined,
    seoDescription: data.seoDescription ? data.seoDescription.trim() : undefined,
    ogTitle: data.ogTitle ? data.ogTitle.trim() : undefined,
    ogDescription: data.ogDescription ? data.ogDescription.trim() : undefined,
    ogImage: data.ogImage ? data.ogImage.trim() : undefined,
    canonicalUrl: data.canonicalUrl ? data.canonicalUrl.trim() : undefined,
    noindex: data.noindex !== undefined ? Boolean(data.noindex) : false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("offers").insert(mapModelToSupabaseOffer(newOffer));
    if (!newOffer.appliesToAll && newOffer.applicableProductIds && newOffer.applicableProductIds.length > 0) {
      const rows = newOffer.applicableProductIds.map((pId) => ({
        offer_id: newOffer.id,
        product_id: pId,
      }));
      await supabase.from("offer_products").insert(rows);
    }
  }

  // Memory store update
  globalStore.__happieeOffers = [newOffer, ...(globalStore.__happieeOffers || [])];
  if (!newOffer.appliesToAll && newOffer.applicableProductIds) {
    const newRelations = newOffer.applicableProductIds.map((pId) => ({
      offerId: newOffer.id,
      productId: pId,
    }));
    globalStore.__happieeOfferProducts = [
      ...(globalStore.__happieeOfferProducts || []),
      ...newRelations,
    ];
  }

  return newOffer;
}

export async function updateAdminOffer(
  id: string,
  data: Partial<Offer> & { applicableProductIds?: string[] }
): Promise<Offer | null> {
  const existingIndex = globalStore.__happieeOffers?.findIndex((o) => o.id === id) ?? -1;
  if (existingIndex === -1) return null;

  const current = globalStore.__happieeOffers![existingIndex];
  const updated: Offer = {
    ...current,
    ...data,
    slug: data.slug ? slugify(data.slug) : current.slug,
    updatedAt: new Date().toISOString(),
  };

  if (data.applicableProductIds !== undefined) {
    updated.applicableProductIds = data.applicableProductIds;
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("offers").update(mapModelToSupabaseOffer(updated)).eq("id", id);
    if (data.applicableProductIds !== undefined) {
      await supabase.from("offer_products").delete().eq("offer_id", id);
      if (!updated.appliesToAll && updated.applicableProductIds && updated.applicableProductIds.length > 0) {
        const rows = updated.applicableProductIds.map((pId) => ({
          offer_id: id,
          product_id: pId,
        }));
        await supabase.from("offer_products").insert(rows);
      }
    }
  }

  globalStore.__happieeOffers![existingIndex] = updated;

  if (data.applicableProductIds !== undefined) {
    globalStore.__happieeOfferProducts = (globalStore.__happieeOfferProducts || []).filter(
      (r) => r.offerId !== id
    );
    if (!updated.appliesToAll && updated.applicableProductIds) {
      const newRelations = updated.applicableProductIds.map((pId) => ({
        offerId: id,
        productId: pId,
      }));
      globalStore.__happieeOfferProducts = [
        ...globalStore.__happieeOfferProducts,
        ...newRelations,
      ];
    }
  }

  return updated;
}

export async function deleteAdminOffer(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.from("offer_products").delete().eq("offer_id", id);
    await supabase.from("offers").delete().eq("id", id);
  }

  globalStore.__happieeOffers = globalStore.__happieeOffers?.filter((o) => o.id !== id);
  globalStore.__happieeOfferProducts = globalStore.__happieeOfferProducts?.filter(
    (r) => r.offerId !== id
  );
  return true;
}

export async function duplicateAdminOffer(id: string): Promise<Offer | null> {
  const existing = await getAdminOfferById(id);
  if (!existing) return null;

  return createAdminOffer({
    ...existing,
    title: `${existing.title} (Copy)`,
    slug: `${existing.slug}-copy-${Date.now().toString(36).slice(-4)}`,
    active: false,
    featured: false,
    applicableProductIds: existing.applicableProductIds || [],
  });
}

// Public Offer Queries
export async function getActiveOffers(): Promise<Offer[]> {
  const offers = await getAdminOffers();
  return offers.filter((o) => isOfferActive(o)).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFeaturedOffer(): Promise<Offer | null> {
  const activeOffers = await getActiveOffers();
  const featured = activeOffers.find((o) => o.featured === true);
  return featured || null;
}

export async function getOfferBySlug(slug: string): Promise<Offer | null> {
  const offers = await getAdminOffers();
  const found = offers.find((o) => o.slug === slug);
  return found || null;
}

export async function getOffersForProduct(productId: string): Promise<Offer[]> {
  const activeOffers = await getActiveOffers();
  return activeOffers.filter(
    (o) => o.appliesToAll || (o.applicableProductIds && o.applicableProductIds.includes(productId))
  );
}

// ==========================================
// 5. DASHBOARD STATS
// ==========================================

export async function getAdminDashboardStats() {
  const products = await getAdminProducts();
  const enquiries = await getAdminEnquiries();
  const categories = await getAdminCategories();
  const offers = await getAdminOffers();

  const activeProducts = products.filter((p) => p.active !== false).length;
  const featuredProducts = products.filter((p) => p.featured === true).length;
  const newEnquiries = enquiries.filter((e) => e.status === "new").length;
  const pendingEnquiries = enquiries.filter((e) => e.status === "new" || e.status === "contacted").length;

  const activeOffers = offers.filter((o) => getOfferStatus(o) === "active").length;
  const scheduledOffers = offers.filter((o) => getOfferStatus(o) === "scheduled").length;
  const expiredOffers = offers.filter((o) => getOfferStatus(o) === "expired").length;

  return {
    totalProducts: products.length,
    activeProducts,
    featuredProducts,
    newEnquiries,
    pendingEnquiries,
    categoriesCount: categories.length,
    totalOffers: offers.length,
    activeOffers,
    scheduledOffers,
    expiredOffers,
  };
}

// Helpers to map Supabase columns to TypeScript model
function mapSupabaseProductToModel(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description || ""),
    shortDescription: row.short_description ? String(row.short_description) : undefined,
    categoryId: String(row.category_id || "classic"),
    image: String(row.image),
    gallery: Array.isArray(row.gallery) ? row.gallery.map(String) : [],
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    priceLabel: row.price_label ? String(row.price_label) : "Price on enquiry",
    weights: Array.isArray(row.weights) ? row.weights.map(String) : ["500g", "1kg"],
    flavours: Array.isArray(row.flavours) ? row.flavours.map(String) : [],
    egglessAvailable: Boolean(row.eggless_available),
    customizable: Boolean(row.customizable),
    featured: Boolean(row.featured),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order || 1),
    seoTitle: row.seo_title ? String(row.seo_title) : undefined,
    seoDescription: row.seo_description ? String(row.seo_description) : undefined,
    seoKeywords: row.seo_keywords ? String(row.seo_keywords) : undefined,
    ogTitle: row.og_title ? String(row.og_title) : undefined,
    ogDescription: row.og_description ? String(row.og_description) : undefined,
    ogImage: row.og_image ? String(row.og_image) : undefined,
    canonicalUrl: row.canonical_url ? String(row.canonical_url) : undefined,
    noindex: Boolean(row.noindex),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function mapModelToSupabaseProduct(p: Product): Record<string, unknown> {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    short_description: p.shortDescription || null,
    category_id: p.categoryId,
    image: p.image,
    gallery: p.gallery || [p.image],
    price: p.price ?? null,
    price_label: p.priceLabel || "Price on enquiry",
    weights: p.weights || [],
    flavours: p.flavours || [],
    eggless_available: p.egglessAvailable,
    customizable: p.customizable,
    featured: p.featured,
    active: p.active,
    sort_order: p.sortOrder,
    seo_title: p.seoTitle || null,
    seo_description: p.seoDescription || null,
    seo_keywords: p.seoKeywords || null,
    og_title: p.ogTitle || null,
    og_description: p.ogDescription || null,
    og_image: p.ogImage || null,
    canonical_url: p.canonicalUrl || null,
    noindex: Boolean(p.noindex),
    updated_at: new Date().toISOString(),
  };
}

function mapSupabaseOfferToModel(row: Record<string, unknown>, productIds: string[] = []): Offer {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    shortDescription: row.short_description ? String(row.short_description) : null,
    description: String(row.description || ""),
    offerType: (row.offer_type as Offer["offerType"]) || "enquiry_only",
    discountType: row.discount_type ? (row.discount_type as Offer["discountType"]) : null,
    discountValue: row.discount_value !== null && row.discount_value !== undefined ? Number(row.discount_value) : null,
    bannerImage: row.banner_image ? String(row.banner_image) : null,
    startAt: row.start_at ? String(row.start_at) : null,
    endAt: row.end_at ? String(row.end_at) : null,
    active: Boolean(row.active),
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order || 1),
    appliesToAll: Boolean(row.applies_to_all),
    applicableProductIds: productIds,
    seoTitle: row.seo_title ? String(row.seo_title) : undefined,
    seoDescription: row.seo_description ? String(row.seo_description) : undefined,
    ogTitle: row.og_title ? String(row.og_title) : undefined,
    ogDescription: row.og_description ? String(row.og_description) : undefined,
    ogImage: row.og_image ? String(row.og_image) : undefined,
    canonicalUrl: row.canonical_url ? String(row.canonical_url) : undefined,
    noindex: Boolean(row.noindex),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function mapModelToSupabaseOffer(o: Offer): Record<string, unknown> {
  return {
    id: o.id,
    title: o.title,
    slug: o.slug,
    short_description: o.shortDescription || null,
    description: o.description,
    offer_type: o.offerType,
    discount_type: o.discountType || null,
    discount_value: o.discountValue ?? null,
    banner_image: o.bannerImage || null,
    start_at: o.startAt || null,
    end_at: o.endAt || null,
    active: o.active,
    featured: o.featured,
    sort_order: o.sortOrder,
    applies_to_all: o.appliesToAll,
    seo_title: o.seoTitle || null,
    seo_description: o.seoDescription || null,
    og_title: o.ogTitle || null,
    og_description: o.ogDescription || null,
    og_image: o.ogImage || null,
    canonical_url: o.canonicalUrl || null,
    noindex: Boolean(o.noindex),
    updated_at: new Date().toISOString(),
  };
}

// ==========================================
// 6. PHASE 8 RE-EXPORTS (Media, Homepage, Settings)
// ==========================================
export * from "./mediaStore";
export * from "./homepageStore";
export * from "./settingsStore";


