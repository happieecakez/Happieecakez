import { cache } from "react";
import { Product, Category, ProductVariant } from "@/types/product";
import { Enquiry, EnquiryStatus } from "@/types/enquiry";
import { Offer, CreateOfferInput } from "@/types/offer";
import { products as initialProducts } from "@/data/products";
import { categories as initialCategories } from "@/data/categories";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/diagnostics";
import { slugify, isOfferActive, getOfferStatus } from "@/lib/utils";
export { slugify, isOfferActive, getOfferStatus };

export const CANONICAL_VARIANTS_MAP: Record<string, ProductVariant[]> = {};
for (const p of initialProducts) {
  if (p.variants && p.variants.length > 0) {
    CANONICAL_VARIANTS_MAP[p.id] = p.variants;
    CANONICAL_VARIANTS_MAP[p.slug] = p.variants;
  }
}

/**
 * Global Store & Memory Cache.
 * Used as fallback ONLY when Supabase credentials are completely unconfigured.
 * For production and admin CRUD, every operation is persisted to Supabase and throws on database error.
 */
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

// Safe path & tag revalidation helper
async function triggerRevalidation(paths: string[], tags: string[] = []) {
  try {
    const { revalidatePath, revalidateTag } = await import("next/cache");
    for (const t of tags) {
      revalidateTag(t);
    }
    for (const p of paths) {
      revalidatePath(p);
    }
  } catch {
    // Ignored in non-server-action or script contexts
  }
}



// ==========================================
// 1. PRODUCT CRUD OPERATIONS
// ==========================================

export const getAdminProducts = cache(async function getAdminProducts(): Promise<Product[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data) {
        // Query product_variants table if available
        const variantsByProductId: Record<string, ProductVariant[]> = {};
        try {
          const { data: vData, error: vErr } = await supabase
            .from("product_variants")
            .select("*")
            .order("sort_order", { ascending: true });
          if (!vErr && vData && Array.isArray(vData)) {
            for (const v of vData) {
              const pId = String(v.product_id);
              if (!variantsByProductId[pId]) variantsByProductId[pId] = [];
              variantsByProductId[pId].push({
                id: String(v.id),
                productId: pId,
                weight: String(v.weight),
                price: v.price !== null && v.price !== undefined ? Number(v.price) : null,
                priceLabel: v.price_label ? String(v.price_label) : undefined,
                available: v.available !== undefined ? Boolean(v.available) : true,
                sortOrder: Number(v.sort_order || 1),
              });
            }
          }
        } catch {
          // Table not ready yet, will fallback to canonical
        }

        const mapped = data.map((row) =>
          mapSupabaseProductToModel(row, variantsByProductId[String(row.id)])
        );
        globalStore.__happieeProducts = mapped;
        return mapped;
      }
      if (error) {
        logSupabaseError("getAdminProducts", error);
      }
    } catch (err) {
      logSupabaseError("getAdminProducts", err);
    }
  }

  // Fallback memory store when Supabase is not configured
  return [...(globalStore.__happieeProducts || [])].sort((a, b) => a.sortOrder - b.sortOrder);
});

/**
 * Public-safe cached projection: excludes inactive/draft products (active === false).
 * Admin routes must continue using getAdminProducts() directly.
 */
async function fetchPublicProductsUncached(): Promise<Product[]> {
  const all = await getAdminProducts();
  return all.filter((p) => p.active !== false).sort((a, b) => a.sortOrder - b.sortOrder);
}

export const getPublicProducts = cache(async function getPublicProducts(): Promise<Product[]> {
  try {
    const { unstable_cache } = await import("next/cache");
    const cached = unstable_cache(
      async () => fetchPublicProductsUncached(),
      ["public-products-list"],
      { revalidate: 60, tags: ["public-products"] }
    );
    return await cached();
  } catch {
    return fetchPublicProductsUncached();
  }
});

export const getAdminProductById = cache(async function getAdminProductById(id: string): Promise<Product | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .or(`id.eq.${id},slug.eq.${id}`)
        .maybeSingle();

      if (!error && data) {
        let variants: ProductVariant[] | undefined;
        try {
          const { data: vData, error: vErr } = await supabase
            .from("product_variants")
            .select("*")
            .eq("product_id", data.id)
            .order("sort_order", { ascending: true });
          if (!vErr && vData && Array.isArray(vData) && vData.length > 0) {
            variants = vData.map((v) => ({
              id: String(v.id),
              productId: String(v.product_id),
              weight: String(v.weight),
              price: v.price !== null && v.price !== undefined ? Number(v.price) : null,
              priceLabel: v.price_label ? String(v.price_label) : undefined,
              available: v.available !== undefined ? Boolean(v.available) : true,
              sortOrder: Number(v.sort_order || 1),
            }));
          }
        } catch {
          // Table not ready
        }
        return mapSupabaseProductToModel(data, variants);
      }
      if (error) {
        logSupabaseError("getAdminProductById", error);
      }
    } catch (err) {
      logSupabaseError("getAdminProductById", err);
    }
  }

  const found = globalStore.__happieeProducts?.find((p) => p.id === id || p.slug === id);
  return found || null;
});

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
    gallery: data.gallery && data.gallery.length > 0 ? data.gallery : [data.image || "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80"],
    price: data.price !== undefined ? data.price : null,
    priceLabel: data.priceLabel || "Price on enquiry",
    weights: data.weights || ["500g", "1kg"],
    flavours: data.flavours || [],
    egglessAvailable: data.egglessAvailable !== undefined ? data.egglessAvailable : true,
    customizable: data.customizable !== undefined ? data.customizable : false,
    featured: data.featured !== undefined ? data.featured : false,
    active: data.active !== undefined ? data.active : true,
    sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : (globalStore.__happieeProducts?.length || 0) + 1,
    seoTitle: data.seoTitle ? data.seoTitle.trim() : undefined,
    seoDescription: data.seoDescription ? data.seoDescription.trim() : undefined,
    seoKeywords: data.seoKeywords ? data.seoKeywords.trim() : undefined,
    ogTitle: data.ogTitle ? data.ogTitle.trim() : undefined,
    ogDescription: data.ogDescription ? data.ogDescription.trim() : undefined,
    ogImage: data.ogImage ? data.ogImage.trim() : undefined,
    canonicalUrl: data.canonicalUrl ? data.canonicalUrl.trim() : undefined,
    variants: data.variants || CANONICAL_VARIANTS_MAP[id] || CANONICAL_VARIANTS_MAP[slug] || [],
    noindex: data.noindex !== undefined ? Boolean(data.noindex) : false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("products").insert(mapModelToSupabaseProduct(newProduct));
    if (error) {
      console.error("[createAdminProduct] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to create product in database: ${error.message}`);
    }

    if (newProduct.variants && newProduct.variants.length > 0) {
      try {
        const variantRows = newProduct.variants.map((v, idx) => ({
          id: v.id || `${newProduct.id}-${v.weight.toLowerCase()}-${idx}`,
          product_id: newProduct.id,
          weight: v.weight,
          price: v.price !== undefined ? v.price : null,
          price_label: v.priceLabel || null,
          available: v.available !== false,
          sort_order: v.sortOrder || idx + 1,
          updated_at: new Date().toISOString(),
        }));
        await supabase.from("product_variants").upsert(variantRows);
      } catch {
        // product_variants table may not exist yet in live Supabase
      }
    }
  }

  globalStore.__happieeProducts = [newProduct, ...(globalStore.__happieeProducts || [])];
  triggerRevalidation(["/brownies", `/brownies/${slug}`, "/", "/customize"], ["public-products"]);
  return newProduct;
}

export async function updateAdminProduct(id: string, data: Partial<Product>): Promise<Product | null> {
  const supabase = getSupabaseServerClient();
  let current: Product | null = null;

  if (supabase) {
    const { data: dbItem, error: fetchErr } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (dbItem && !fetchErr) {
      current = mapSupabaseProductToModel(dbItem);
    }
  }

  if (!current) {
    current = globalStore.__happieeProducts?.find((p) => p.id === id) || null;
  }

  if (!current) {
    throw new Error(`Product ${id} not found`);
  }

  const updated: Product = {
    ...current,
    ...data,
    variants: data.variants !== undefined ? data.variants : current.variants,
    slug: data.slug ? slugify(data.slug) : current.slug,
    updatedAt: new Date().toISOString(),
  };

  if (supabase) {
    const { error: updateErr } = await supabase
      .from("products")
      .update(mapModelToSupabaseProduct(updated))
      .eq("id", id);

    if (updateErr) {
      console.error("[updateAdminProduct] Supabase error:", updateErr.message, updateErr.hint);
      throw new Error(`Failed to update product in database: ${updateErr.message}`);
    }

    if (updated.variants && updated.variants.length > 0) {
      try {
        const variantRows = updated.variants.map((v, idx) => ({
          id: v.id || `${updated.id}-${v.weight.toLowerCase()}-${idx}`,
          product_id: updated.id,
          weight: v.weight,
          price: v.price !== undefined ? v.price : null,
          price_label: v.priceLabel || null,
          available: v.available !== false,
          sort_order: v.sortOrder || idx + 1,
          updated_at: new Date().toISOString(),
        }));
        await supabase.from("product_variants").upsert(variantRows);
      } catch {
        // product_variants table may not exist yet in live Supabase
      }
    }
  }

  const existingIndex = globalStore.__happieeProducts?.findIndex((p) => p.id === id) ?? -1;
  if (existingIndex !== -1) {
    globalStore.__happieeProducts![existingIndex] = updated;
  } else {
    globalStore.__happieeProducts = [updated, ...(globalStore.__happieeProducts || [])];
  }

  triggerRevalidation(["/brownies", `/brownies/${updated.slug}`, "/", "/customize"], ["public-products"]);
  return updated;
}

export async function deleteAdminProduct(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      console.error("[deleteAdminProduct] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to delete product from database: ${error.message}`);
    }
  }

  globalStore.__happieeProducts = globalStore.__happieeProducts?.filter((p) => p.id !== id);
  triggerRevalidation(["/brownies", "/", "/customize"], ["public-products"]);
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
    active: false,
    featured: false,
  });
}

// ==========================================
// 2. CATEGORY CRUD OPERATIONS
// ==========================================

export const getAdminCategories = cache(async function getAdminCategories(): Promise<Category[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data) {
        const mapped = data.map(mapSupabaseCategoryToModel);
        globalStore.__happieeCategories = mapped;
        return mapped;
      }
      if (error) {
        logSupabaseError("getAdminCategories", error);
      }
    } catch (err) {
      logSupabaseError("getAdminCategories", err);
    }
  }

  return [...(globalStore.__happieeCategories || [])].sort((a, b) => a.sortOrder - b.sortOrder);
});

/**
 * Public-safe cached projection: excludes inactive categories (active === false).
 * Admin routes must continue using getAdminCategories() directly.
 */
async function fetchPublicCategoriesUncached(): Promise<Category[]> {
  const all = await getAdminCategories();
  return all.filter((c) => c.active !== false).sort((a, b) => a.sortOrder - b.sortOrder);
}

export const getPublicCategories = cache(async function getPublicCategories(): Promise<Category[]> {
  try {
    const { unstable_cache } = await import("next/cache");
    const cached = unstable_cache(
      async () => fetchPublicCategoriesUncached(),
      ["public-categories-list"],
      { revalidate: 60, tags: ["public-categories"] }
    );
    return await cached();
  } catch {
    return fetchPublicCategoriesUncached();
  }
});

export async function createAdminCategory(data: Partial<Category>): Promise<Category> {
  const id = data.id || slugify(data.name || "category");
  const newCat: Category = {
    id,
    slug: data.slug ? slugify(data.slug) : slugify(data.name || "category"),
    name: data.name || "New Category",
    description: data.description || "",
    sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : (globalStore.__happieeCategories?.length || 0) + 1,
    active: data.active !== undefined ? data.active : true,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("categories").insert(mapModelToSupabaseCategory(newCat));
    if (error) {
      console.error("[createAdminCategory] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to create category in database: ${error.message}`);
    }
  }

  globalStore.__happieeCategories = [...(globalStore.__happieeCategories || []), newCat];
  triggerRevalidation(["/brownies", "/", "/customize"], ["public-categories", "public-products"]);
  return newCat;
}

export async function updateAdminCategory(id: string, data: Partial<Category>): Promise<Category | null> {
  const supabase = getSupabaseServerClient();
  let current: Category | null = null;

  if (supabase) {
    const { data: dbCat, error: fetchErr } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
    if (dbCat && !fetchErr) {
      current = mapSupabaseCategoryToModel(dbCat);
    }
  }

  if (!current) {
    current = globalStore.__happieeCategories?.find((c) => c.id === id) || null;
  }

  if (!current) {
    throw new Error(`Category ${id} not found`);
  }

  const updated: Category = {
    ...current,
    ...data,
    slug: data.slug ? slugify(data.slug) : current.slug,
  };

  if (supabase) {
    const { error: updateErr } = await supabase
      .from("categories")
      .update(mapModelToSupabaseCategory(updated))
      .eq("id", id);

    if (updateErr) {
      console.error("[updateAdminCategory] Supabase error:", updateErr.message, updateErr.hint);
      throw new Error(`Failed to update category in database: ${updateErr.message}`);
    }
  }

  const idx = globalStore.__happieeCategories?.findIndex((c) => c.id === id) ?? -1;
  if (idx !== -1) {
    globalStore.__happieeCategories![idx] = updated;
  } else {
    globalStore.__happieeCategories = [...(globalStore.__happieeCategories || []), updated];
  }

  triggerRevalidation(["/brownies", "/", "/customize"], ["public-categories", "public-products"]);
  return updated;
}

export async function deleteAdminCategory(id: string): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    // Foreign key safety check: check products associated with this category
    const { data: prods, error: pErr } = await supabase.from("products").select("id, name").eq("category_id", id);
    if (!pErr && prods && prods.length > 0) {
      return {
        success: false,
        error: `Cannot delete: This category currently contains ${prods.length} brownie(s) (${prods.map((p) => p.name).slice(0, 3).join(", ")}). Please reassign or delete them first.`,
      };
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      console.error("[deleteAdminCategory] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to delete category: ${error.message}`);
    }
  } else {
    const productsInCategory = globalStore.__happieeProducts?.filter((p) => p.categoryId === id);
    if (productsInCategory && productsInCategory.length > 0) {
      return {
        success: false,
        error: `Cannot delete: This category currently contains ${productsInCategory.length} brownies. Please reassign or deactivate them first.`,
      };
    }
  }

  globalStore.__happieeCategories = globalStore.__happieeCategories?.filter((c) => c.id !== id);
  triggerRevalidation(["/brownies", "/", "/customize"], ["public-categories", "public-products"]);
  return { success: true };
}

// ==========================================
// 3. ENQUIRY CRM OPERATIONS
// ==========================================

export const DEFAULT_ENQUIRIES_PAGE_SIZE = 50;
export const MAX_ENQUIRIES_PAGE_SIZE = 100;
export const ENQUIRIES_EXPORT_CHUNK_SIZE = 200;

export interface PaginatedEnquiriesResult {
  enquiries: Enquiry[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export const getAdminEnquiries = cache(async function getAdminEnquiries(): Promise<Enquiry[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });

      if (!error && data) {
        globalStore.__happieeEnquiries = data;
        return data;
      }
      if (error) {
        logSupabaseError("getAdminEnquiries", error);
      }
    } catch (err) {
      logSupabaseError("getAdminEnquiries", err);
    }
  }

  return [...(globalStore.__happieeEnquiries || [])];
});

export async function getAdminEnquiriesBounded(maxRows: number = 5000): Promise<Enquiry[]> {
  const safeMax = Math.max(1, Math.min(maxRows, 10_000));
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(0, safeMax - 1);

      if (!error && data) {
        return data;
      }
      if (error) {
        logSupabaseError("getAdminEnquiriesBounded", error);
      }
    } catch (err) {
      logSupabaseError("getAdminEnquiriesBounded", err);
    }
  }

  return [...(globalStore.__happieeEnquiries || [])].slice(0, safeMax);
}

export async function getAdminEnquiriesPaginated(options?: {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  search?: string;
}): Promise<PaginatedEnquiriesResult> {
  const page = Math.max(1, options?.page || 1);
  const limit = Math.max(1, Math.min(options?.limit || DEFAULT_ENQUIRIES_PAGE_SIZE, MAX_ENQUIRIES_PAGE_SIZE));
  const offset = (page - 1) * limit;
  const status = options?.status && options.status !== "all" ? options.status : undefined;
  const type = options?.type && options.type !== "all" ? options.type : undefined;
  const search = options?.search?.trim() || "";

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      let query = supabase
        .from("enquiries")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });

      if (status) query = query.eq("status", status);
      if (type) query = query.eq("enquiry_type", type);
      if (search) {
        const escaped = search.replace(/[%_\\]/g, "\\$&");
        query = query.or(
          `customer_name.ilike.%${escaped}%,phone.ilike.%${escaped}%,email.ilike.%${escaped}%,message.ilike.%${escaped}%,product_name.ilike.%${escaped}%`
        );
      }

      const { data, count, error } = await query.range(offset, offset + limit - 1);
      if (!error && data) {
        const total = typeof count === "number" ? count : offset + data.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
          enquiries: data,
          pagination: {
            page,
            limit,
            total,
            totalPages,
            hasMore: offset + data.length < total,
          },
        };
      }
      if (error) {
        logSupabaseError("getAdminEnquiriesPaginated", error);
      }
    } catch (err) {
      logSupabaseError("getAdminEnquiriesPaginated", err);
    }
  }

  let local = [...(globalStore.__happieeEnquiries || [])];
  local.sort((a, b) => {
    const timeDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    return timeDiff !== 0 ? timeDiff : String(b.id).localeCompare(String(a.id));
  });
  if (status) local = local.filter((e) => e.status === status);
  if (type) local = local.filter((e) => e.enquiry_type === type);
  if (search) {
    const q = search.toLowerCase();
    local = local.filter(
      (e) =>
        (e.customer_name && e.customer_name.toLowerCase().includes(q)) ||
        (e.phone && e.phone.includes(q)) ||
        (e.email && e.email.toLowerCase().includes(q)) ||
        (e.message && e.message.toLowerCase().includes(q)) ||
        (e.product_name && e.product_name.toLowerCase().includes(q))
    );
  }

  const total = local.length;
  const paged = local.slice(offset, offset + limit);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    enquiries: paged,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: offset + paged.length < total,
    },
  };
}

export async function* getAdminEnquiriesChunked(
  chunkSize: number = ENQUIRIES_EXPORT_CHUNK_SIZE
): AsyncGenerator<Enquiry[], void, unknown> {
  const safeChunk = Math.max(1, Math.min(chunkSize, 500));
  const supabase = getSupabaseServerClient();

  if (supabase) {
    let offset = 0;
    while (true) {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(offset, offset + safeChunk - 1);

      if (error) {
        logSupabaseError("getAdminEnquiriesChunked", error);
        throw new Error(error.message || "Failed to fetch enquiry chunk");
      }

      if (!data || data.length === 0) {
        break;
      }

      yield data;
      if (data.length < safeChunk) {
        break;
      }
      offset += safeChunk;
    }
    return;
  }

  const local = [...(globalStore.__happieeEnquiries || [])];
  for (let offset = 0; offset < local.length; offset += safeChunk) {
    yield local.slice(offset, offset + safeChunk);
  }
}

export const getAdminEnquiryById = cache(async function getAdminEnquiryById(id: string): Promise<Enquiry | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!error && data) {
        return data;
      }
      if (error) {
        logSupabaseError("getAdminEnquiryById", error);
      }
    } catch (err) {
      logSupabaseError("getAdminEnquiryById", err);
    }
  }

  const found = globalStore.__happieeEnquiries?.find((e) => e.id === id);
  return found || null;
});

export async function updateAdminEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  adminNotes?: string
): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const updatePayload: Record<string, unknown> = { status };
    if (adminNotes !== undefined) updatePayload.admin_notes = adminNotes;

    const { error } = await supabase.from("enquiries").update(updatePayload).eq("id", id);
    if (error) {
      console.error("[updateAdminEnquiryStatus] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to update enquiry status in database: ${error.message}`);
    }
  }

  const idx = globalStore.__happieeEnquiries?.findIndex((e) => e.id === id) ?? -1;
  if (idx !== -1) {
    globalStore.__happieeEnquiries![idx].status = status;
    if (adminNotes !== undefined) {
      (globalStore.__happieeEnquiries![idx] as unknown as { admin_notes: string }).admin_notes = adminNotes;
    }
  }

  return true;
}

export async function deleteAdminEnquiry(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) {
      console.error("[deleteAdminEnquiry] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to delete enquiry from database: ${error.message}`);
    }
  }

  globalStore.__happieeEnquiries = globalStore.__happieeEnquiries?.filter((e) => e.id !== id);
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

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("enquiries").insert(newEnquiry);
    if (error) {
      console.error("[recordPublicEnquiry] Supabase error:", error.code ?? "DB_ERROR");
      throw new Error("Failed to persist enquiry.");
    }
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("Enquiry database service is unavailable.");
  }

  globalStore.__happieeEnquiries = [newEnquiry, ...(globalStore.__happieeEnquiries || [])];
  return newEnquiry;
}

// ==========================================
// 4. OFFERS CRUD & TIMEZONE LOGIC
// ==========================================



export const getAdminOffers = cache(async function getAdminOffers(): Promise<Offer[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data: offersData, error: offersError } = await supabase
        .from("offers")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!offersError && offersData) {
        const { data: relations } = await supabase.from("offer_products").select("*");
        const mapped = offersData.map((row) => {
          const prodIds = (relations || [])
            .filter((r: { offer_id: string; product_id: string }) => r.offer_id === row.id)
            .map((r: { product_id: string }) => r.product_id);
          return mapSupabaseOfferToModel(row, prodIds);
        });
        globalStore.__happieeOffers = mapped;
        return mapped;
      }
      if (offersError) {
        logSupabaseError("getAdminOffers", offersError);
      }
    } catch (err) {
      logSupabaseError("getAdminOffers", err);
    }
  }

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
});

export const getAdminOfferById = cache(async function getAdminOfferById(id: string): Promise<Offer | null> {
  const offers = await getAdminOffers();
  const found = offers.find((o) => o.id === id || o.slug === id);
  return found || null;
});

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

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("offers").insert(mapModelToSupabaseOffer(newOffer));
      if (error) {
        logSupabaseError("createAdminOffer", error);
        throw new Error(`Failed to create offer in database: ${error.message}`);
      }

      if (!newOffer.appliesToAll && newOffer.applicableProductIds && newOffer.applicableProductIds.length > 0) {
        const rows = newOffer.applicableProductIds.map((pId) => ({
          offer_id: newOffer.id,
          product_id: pId,
        }));
        const { error: relError } = await supabase.from("offer_products").insert(rows);
        if (relError) {
          logSupabaseError("createAdminOffer:offer_products", relError);
        }
      }
    } catch (err) {
      logSupabaseError("createAdminOffer", err);
      throw err;
    }
  }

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

  triggerRevalidation(["/offers", `/offers/${slug}`, "/"], ["public-offers"]);
  return newOffer;
}

export async function updateAdminOffer(
  id: string,
  data: Partial<Offer> & { applicableProductIds?: string[] }
): Promise<Offer | null> {
  const supabase = getSupabaseServerClient();
  let current: Offer | null = null;

  if (supabase) {
    const { data: dbOffer, error: fetchErr } = await supabase.from("offers").select("*").eq("id", id).maybeSingle();
    if (dbOffer && !fetchErr) {
      const { data: rels } = await supabase.from("offer_products").select("product_id").eq("offer_id", id);
      current = mapSupabaseOfferToModel(dbOffer, (rels || []).map((r: { product_id: string }) => r.product_id));
    }
  }

  if (!current) {
    current = globalStore.__happieeOffers?.find((o) => o.id === id) || null;
  }

  if (!current) {
    throw new Error(`Offer ${id} not found`);
  }

  const updated: Offer = {
    ...current,
    ...data,
    slug: data.slug ? slugify(data.slug) : current.slug,
    updatedAt: new Date().toISOString(),
  };

  if (data.applicableProductIds !== undefined) {
    updated.applicableProductIds = data.applicableProductIds;
  }

  if (supabase) {
    try {
      const { error: updateErr } = await supabase.from("offers").update(mapModelToSupabaseOffer(updated)).eq("id", id);
      if (updateErr) {
        logSupabaseError("updateAdminOffer", updateErr);
        throw new Error(`Failed to update offer in database: ${updateErr.message}`);
      }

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
    } catch (err) {
      logSupabaseError("updateAdminOffer", err);
      throw err;
    }
  }

  const existingIndex = globalStore.__happieeOffers?.findIndex((o) => o.id === id) ?? -1;
  if (existingIndex !== -1) {
    globalStore.__happieeOffers![existingIndex] = updated;
  } else {
    globalStore.__happieeOffers = [updated, ...(globalStore.__happieeOffers || [])];
  }

  triggerRevalidation(["/offers", `/offers/${updated.slug}`, "/"], ["public-offers"]);
  return updated;
}

export async function deleteAdminOffer(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      await supabase.from("offer_products").delete().eq("offer_id", id);
      const { error } = await supabase.from("offers").delete().eq("id", id);
      if (error) {
        logSupabaseError("deleteAdminOffer", error);
        throw new Error(`Failed to delete offer from database: ${error.message}`);
      }
    } catch (err) {
      logSupabaseError("deleteAdminOffer", err);
      throw err;
    }
  }

  globalStore.__happieeOffers = globalStore.__happieeOffers?.filter((o) => o.id !== id);
  globalStore.__happieeOfferProducts = globalStore.__happieeOfferProducts?.filter(
    (r) => r.offerId !== id
  );

  triggerRevalidation(["/offers", "/"], ["public-offers"]);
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

// Public-safe cached non-draft offers (active !== false); isOfferActive() still runs on every read
async function fetchPublicOffersUncached(): Promise<Offer[]> {
  const offers = await getAdminOffers();
  return offers.filter((o) => o.active !== false).sort((a, b) => a.sortOrder - b.sortOrder);
}

async function getCachedNonDraftOffers(): Promise<Offer[]> {
  try {
    const { unstable_cache } = await import("next/cache");
    const cached = unstable_cache(
      async () => fetchPublicOffersUncached(),
      ["public-offers-list"],
      { revalidate: 60, tags: ["public-offers"] }
    );
    return await cached();
  } catch {
    return fetchPublicOffersUncached();
  }
}

// Public Offer Queries
export const getActiveOffers = cache(async function getActiveOffers(): Promise<Offer[]> {
  const offers = await getCachedNonDraftOffers();
  return offers.filter((o) => isOfferActive(o)).sort((a, b) => a.sortOrder - b.sortOrder);
});

export async function getFeaturedOffer(): Promise<Offer | null> {
  const activeOffers = await getActiveOffers();
  const featured = activeOffers.find((o) => o.featured === true);
  return featured || null;
}

export async function getOfferBySlug(slug: string): Promise<Offer | null> {
  const offers = await getCachedNonDraftOffers();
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

// ==========================================
// MAPPERS (CamelCase <-> Snake_case)
// ==========================================

export function mapSupabaseProductToModel(
  row: Record<string, unknown>,
  variantsOverride?: ProductVariant[]
): Product {
  const pId = String(row.id);
  const pSlug = String(row.slug);
  const canonical = initialProducts.find((p) => p.id === pId || p.slug === pSlug);

  const variants =
    variantsOverride && variantsOverride.length > 0
      ? variantsOverride
      : (CANONICAL_VARIANTS_MAP[pId] || CANONICAL_VARIANTS_MAP[pSlug] || canonical?.variants || []);

  const weights =
    Array.isArray(row.weights) && row.weights.length > 0
      ? row.weights.map(String)
      : (variants.length > 0 ? variants.map((v) => v.weight) : ["250g", "500g", "1kg"]);

  return {
    id: pId,
    name: String(row.name),
    slug: pSlug,
    description: String(row.description || ""),
    shortDescription: row.short_description
      ? String(row.short_description)
      : (canonical?.shortDescription || undefined),
    categoryId: String(row.category_id || "classic"),
    categoryName: canonical?.categoryName,
    image: String(
      row.image ||
        canonical?.image ||
        "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85"
    ),
    gallery:
      Array.isArray(row.gallery) && row.gallery.length > 0
        ? row.gallery.map(String)
        : (canonical?.gallery || [
            String(
              row.image ||
                "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85"
            ),
          ]),
    price:
      row.price !== null && row.price !== undefined
        ? Number(row.price)
        : (canonical?.price ?? null),
    priceLabel: row.price_label ? String(row.price_label) : (canonical?.priceLabel || "Price on enquiry"),
    weights,
    variants,
    flavours:
      Array.isArray(row.flavours) && row.flavours.length > 0
        ? row.flavours.map(String)
        : (canonical?.flavours || []),
    flavourNotes: canonical?.flavourNotes || [],
    egglessAvailable:
      row.eggless_available !== undefined ? Boolean(row.eggless_available) : true,
    customizable: Boolean(row.customizable),
    featured: Boolean(row.featured),
    active: row.active !== undefined ? Boolean(row.active) : true,
    sortOrder: Number(row.sort_order || canonical?.sortOrder || 1),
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
    imageUrl: String(
      row.image ||
        canonical?.imageUrl ||
        "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=85"
    ),
    imageAlt: canonical?.imageAlt || String(row.name),
    isSignature: Boolean(row.featured) || Boolean(canonical?.isSignature),
    isAvailable: row.active !== undefined ? Boolean(row.active) : true,
  };
}

export function mapModelToSupabaseProduct(p: Product): Record<string, unknown> {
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

export function mapSupabaseCategoryToModel(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: row.description ? String(row.description) : undefined,
    sortOrder: Number(row.sort_order ?? 1),
    active: row.active !== undefined ? Boolean(row.active) : true,
  };
}

export function mapModelToSupabaseCategory(c: Category): Record<string, unknown> {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description || null,
    sort_order: c.sortOrder,
    active: c.active !== undefined ? Boolean(c.active) : true,
  };
}

export function mapSupabaseOfferToModel(row: Record<string, unknown>, productIds: string[] = []): Offer {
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

export function mapModelToSupabaseOffer(o: Offer): Record<string, unknown> {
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

// Re-exports
export * from "./mediaStore";
export * from "./homepageStore";
export * from "./settingsStore";
