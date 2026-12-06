import { MediaItem, CreateMediaInput, UpdateMediaInput, MediaUsage } from "@/types/media";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/diagnostics";

// Global in-memory fallback store
const globalStore = globalThis as unknown as {
  __happieeMedia?: MediaItem[];
  __happieeProducts?: Record<string, unknown>[];
  __happieeOffers?: Record<string, unknown>[];
  __happieeHomepage?: Record<string, unknown>;
  __happieeSettings?: Record<string, unknown>;
};

export function normalizeMediaItem(item: Partial<MediaItem>): MediaItem {
  const url = item.publicUrl || item.url || "";
  const size = item.fileSize || item.size || 0;
  const mime = item.mimeType || "image/jpeg";
  const format =
    item.format ||
    (mime.includes("webp")
      ? "webp"
      : mime.includes("png")
      ? "png"
      : mime.includes("gif")
      ? "gif"
      : "jpg");
  const created = item.createdAt || item.uploadedAt || new Date().toISOString();

  return {
    id: item.id || `media-${Date.now()}`,
    fileName: item.fileName || "image.jpg",
    storagePath: item.storagePath || "",
    publicUrl: url,
    url: url,
    altText: item.altText || "",
    title: item.title || "",
    category: item.category || "general",
    fileSize: size,
    size: size,
    mimeType: mime,
    format: format,
    width: item.width || 1200,
    height: item.height || 1200,
    createdAt: created,
    updatedAt: item.updatedAt || created,
    uploadedAt: created,
  };
}

const rawInitialMedia: Partial<MediaItem>[] = [
  {
    id: "media-hero",
    fileName: "hero-fudgy-brownies.jpg",
    storagePath: "hero/hero-fudgy-brownies.jpg",
    publicUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    altText: "Happiee-Cakez handcrafted fudgy brownies with crinkly tops",
    title: "Hero Fresh Fudgy Brownies",
    category: "homepage",
    fileSize: 245800,
    mimeType: "image/jpeg",
    width: 1200,
    height: 800,
  },
  {
    id: "media-chess",
    fileName: "chess-brownie.jpg",
    storagePath: "products/chess-brownie.jpg",
    publicUrl: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    altText: "Happiee-Cakez Chess Brownie with dark and white chocolate checkerboard pattern",
    title: "Chess Brownie Checkerboard",
    category: "products",
    fileSize: 184500,
    mimeType: "image/jpeg",
    width: 1200,
    height: 1200,
  },
  {
    id: "media-bites",
    fileName: "brownie-bites-dip.jpg",
    storagePath: "products/brownie-bites-dip.jpg",
    publicUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    altText: "Brownie bites served with warm chocolate ganache dip",
    title: "Brownie Bites with Dip",
    category: "products",
    fileSize: 195200,
    mimeType: "image/jpeg",
    width: 1200,
    height: 1200,
  },
  {
    id: "media-weekend-box",
    fileName: "weekend-brownie-box.jpg",
    storagePath: "offers/weekend-brownie-box.jpg",
    publicUrl: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=80",
    altText: "Special weekend artisanal brownie boxes",
    title: "Weekend Brownie Box Assortment",
    category: "offers",
    fileSize: 210400,
    mimeType: "image/jpeg",
    width: 1200,
    height: 800,
  },
  {
    id: "media-custom-slab",
    fileName: "custom-celebration-slab.jpg",
    storagePath: "homepage/custom-celebration-slab.jpg",
    publicUrl: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    altText: "Custom celebration brownie slab with chocolate lettering",
    title: "Custom Celebration Brownie Slab",
    category: "homepage",
    fileSize: 228900,
    mimeType: "image/jpeg",
    width: 1200,
    height: 900,
  },
  {
    id: "media-occasions-bday",
    fileName: "occasions-birthday.jpg",
    storagePath: "occasions/occasions-birthday.jpg",
    publicUrl: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80",
    altText: "Artisanal birthday celebration brownies",
    title: "Occasions Birthday Slab",
    category: "homepage",
    fileSize: 172300,
    mimeType: "image/jpeg",
    width: 800,
    height: 600,
  },
  {
    id: "media-story-poster",
    fileName: "brand-story-poster.jpg",
    storagePath: "branding/brand-story-poster.jpg",
    publicUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
    altText: "Happiee-Cakez kitchen artisanal baking poster",
    title: "Brand Story Kitchen Poster",
    category: "branding",
    fileSize: 268000,
    mimeType: "image/jpeg",
    width: 1200,
    height: 1600,
  },
  {
    id: "media-insta-1",
    fileName: "instagram-gift-box.jpg",
    storagePath: "instagram/instagram-gift-box.jpg",
    publicUrl: "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=600&q=80",
    altText: "Happiee-Cakez assorted brownie gift box tied with ribbon",
    title: "Instagram Ribbon Gift Box",
    category: "homepage",
    fileSize: 142000,
    mimeType: "image/jpeg",
    width: 600,
    height: 600,
  },
  {
    id: "media-insta-2",
    fileName: "instagram-bites-dip.jpg",
    storagePath: "instagram/instagram-bites-dip.jpg",
    publicUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    altText: "Brownie bites being dipped into warm chocolate ganache",
    title: "Instagram Bites and Ganache Dip",
    category: "homepage",
    fileSize: 156400,
    mimeType: "image/jpeg",
    width: 600,
    height: 600,
  },
  {
    id: "media-insta-3",
    fileName: "instagram-classic-crinkle.jpg",
    storagePath: "instagram/instagram-classic-crinkle.jpg",
    publicUrl: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80",
    altText: "Classic fudge brownie with signature crinkle crust",
    title: "Instagram Classic Crinkle Crust",
    category: "homepage",
    fileSize: 151200,
    mimeType: "image/jpeg",
    width: 600,
    height: 600,
  },
  {
    id: "media-insta-4",
    fileName: "instagram-number-slab.jpg",
    storagePath: "instagram/instagram-number-slab.jpg",
    publicUrl: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=600&q=80",
    altText: "Custom birthday number brownie slab decorated with chocolate drops",
    title: "Instagram Birthday Number Slab",
    category: "homepage",
    fileSize: 148800,
    mimeType: "image/jpeg",
    width: 600,
    height: 600,
  },
];

const initialMedia: MediaItem[] = rawInitialMedia.map(normalizeMediaItem);

if (!globalStore.__happieeMedia) {
  globalStore.__happieeMedia = [...initialMedia];
}

export const DEFAULT_MEDIA_PAGE_SIZE = 50;
export const MAX_MEDIA_PAGE_SIZE = 100;

export interface PaginatedMediaResult {
  items: MediaItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export async function getAdminMedia(filters?: {
  category?: string;
  query?: string;
  search?: string;
  sortBy?: "newest" | "oldest" | "name" | "size";
  limit?: number;
}): Promise<MediaItem[]> {
  const supabase = getSupabaseServerClient();
  let results: MediaItem[] = [];
  const safeMax = Math.max(1, Math.min(filters?.limit || 500, 1000));

  if (supabase) {
    try {
      let query = supabase
        .from("media")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(0, safeMax - 1);
      if (filters?.category && filters.category !== "all") {
        query = query.eq("category", filters.category);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        results = data.map(mapSupabaseMediaToModel);
      }
      if (error) {
        logSupabaseError("getAdminMedia", error);
      }
    } catch (err) {
      logSupabaseError("getAdminMedia", err);
    }
  }

  if (results.length === 0) {
    results = [...(globalStore.__happieeMedia || [])];
  }

  // Filter by category
  if (filters?.category && filters.category !== "all") {
    const cat = filters.category.toLowerCase();
    results = results.filter((m) => {
      const itemCat = (m.category || "").toLowerCase();
      if (itemCat === cat) return true;
      if (cat === "products" && (itemCat === "product" || itemCat === "products")) return true;
      if (cat === "offers" && (itemCat === "offer" || itemCat === "offers")) return true;
      if (cat === "branding" && (itemCat === "logo" || itemCat === "branding")) return true;
      return false;
    });
  }

  // Filter by text search
  const searchTerm = (filters?.search || filters?.query || "").toLowerCase().trim();
  if (searchTerm) {
    results = results.filter(
      (m) =>
        m.fileName.toLowerCase().includes(searchTerm) ||
        m.title.toLowerCase().includes(searchTerm) ||
        m.altText.toLowerCase().includes(searchTerm)
    );
  }

  // Sort
  if (filters?.sortBy === "oldest") {
    results.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else if (filters?.sortBy === "name") {
    results.sort((a, b) => a.title.localeCompare(b.title));
  } else if (filters?.sortBy === "size") {
    results.sort((a, b) => (b.size || 0) - (a.size || 0));
  } else {
    // Newest first by default
    results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return results;
}

export async function getAdminMediaPaginated(filters?: {
  category?: string;
  query?: string;
  search?: string;
  sortBy?: "newest" | "oldest" | "name" | "size";
  page?: number;
  limit?: number;
}): Promise<PaginatedMediaResult> {
  const page = Math.max(1, filters?.page || 1);
  const limit = Math.max(1, Math.min(filters?.limit || DEFAULT_MEDIA_PAGE_SIZE, MAX_MEDIA_PAGE_SIZE));
  const offset = (page - 1) * limit;
  const searchTerm = (filters?.search || filters?.query || "").trim();
  const sortBy = filters?.sortBy || "newest";

  // Direct Supabase range pagination when no client-side fuzzy search is needed
  const supabase = getSupabaseServerClient();
  if (supabase && !searchTerm) {
    try {
      let query = supabase.from("media").select("*", { count: "exact" });
      if (filters?.category && filters.category !== "all") {
        query = query.eq("category", filters.category);
      }
      if (sortBy === "oldest") {
        query = query.order("created_at", { ascending: true }).order("id", { ascending: true });
      } else if (sortBy === "name") {
        query = query.order("title", { ascending: true }).order("id", { ascending: true });
      } else if (sortBy === "size") {
        query = query.order("size", { ascending: false }).order("id", { ascending: false });
      } else {
        query = query.order("created_at", { ascending: false }).order("id", { ascending: false });
      }

      const { data, count, error } = await query.range(offset, offset + limit - 1);
      if (!error && data) {
        const items = data.map(mapSupabaseMediaToModel);
        const total = typeof count === "number" ? count : offset + items.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
          items,
          pagination: {
            page,
            limit,
            total,
            totalPages,
            hasMore: offset + items.length < total,
          },
        };
      }
      if (error) {
        logSupabaseError("getAdminMediaPaginated", error);
      }
    } catch (err) {
      logSupabaseError("getAdminMediaPaginated", err);
    }
  }

  const allFiltered = await getAdminMedia(filters);
  const total = allFiltered.length;
  const items = allFiltered.slice(offset, offset + limit);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: offset + items.length < total,
    },
  };
}

export async function getAdminMediaById(id: string): Promise<MediaItem | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from("media").select("*").eq("id", id).maybeSingle();
      if (!error && data) {
        return mapSupabaseMediaToModel(data);
      }
      if (error) {
        logSupabaseError("getAdminMediaById", error);
      }
    } catch (err) {
      logSupabaseError("getAdminMediaById", err);
    }
  }

  const found = globalStore.__happieeMedia?.find((m) => m.id === id || m.url === id || m.publicUrl === id);
  return found || null;
}

export async function createAdminMedia(input: CreateMediaInput): Promise<MediaItem> {
  const newId = `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  let safeAltText = input.altText?.trim() || "";
  if (!safeAltText) {
    const cleanName = input.fileName
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]+/g, " ")
      .trim();
    safeAltText = cleanName ? `Happiee-Cakez ${cleanName}` : "Happiee-Cakez artisanal handmade brownie creation";
  }

  const rawItem: Partial<MediaItem> = {
    id: newId,
    fileName: input.fileName.trim(),
    storagePath: input.storagePath || `uploads/${input.fileName}`,
    publicUrl: input.publicUrl.trim(),
    url: input.publicUrl.trim(),
    altText: safeAltText,
    title: input.title?.trim() || input.fileName.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
    category: input.category || "general",
    fileSize: input.fileSize || 0,
    size: input.fileSize || 0,
    mimeType: input.mimeType || "image/jpeg",
    width: input.width || 1200,
    height: input.height || 1200,
    createdAt: now,
    updatedAt: now,
    uploadedAt: now,
  };

  const newMedia = normalizeMediaItem(rawItem);

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("media").insert({
      id: newMedia.id,
      file_name: newMedia.fileName,
      storage_path: newMedia.storagePath,
      public_url: newMedia.publicUrl,
      alt_text: newMedia.altText,
      title: newMedia.title,
      category: newMedia.category,
      file_size: newMedia.fileSize,
      mime_type: newMedia.mimeType,
      created_at: newMedia.createdAt,
      updated_at: newMedia.updatedAt,
    });
    if (error) {
      console.error("[createAdminMedia] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to save media metadata in database: ${error.message}`);
    }
  }

  globalStore.__happieeMedia = [newMedia, ...(globalStore.__happieeMedia || [])];
  return newMedia;
}

export async function updateAdminMedia(
  id: string,
  input: UpdateMediaInput
): Promise<MediaItem | null> {
  const existing = await getAdminMediaById(id);
  if (!existing) return null;

  const updated: MediaItem = normalizeMediaItem({
    ...existing,
    altText: input.altText !== undefined ? input.altText.trim() : existing.altText,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    category: input.category || existing.category,
    updatedAt: new Date().toISOString(),
  });

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase
      .from("media")
      .update({
        alt_text: updated.altText,
        title: updated.title,
        category: updated.category,
        updated_at: updated.updatedAt,
      })
      .eq("id", id);
    if (error) {
      console.error("[updateAdminMedia] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to update media item in database: ${error.message}`);
    }
  }

  const idx = globalStore.__happieeMedia?.findIndex((m) => m.id === id) ?? -1;
  if (idx !== -1) {
    globalStore.__happieeMedia![idx] = updated;
  }

  return updated;
}

export async function checkMediaUsage(mediaIdOrUrl: string): Promise<MediaUsage[]> {
  const media = await getAdminMediaById(mediaIdOrUrl);
  const targetUrl = media ? media.publicUrl : mediaIdOrUrl;
  const usages: MediaUsage[] = [];

  // 1. Check Products
  const products = (globalStore.__happieeProducts || []) as Array<Record<string, unknown>>;
  for (const p of products) {
    if (p.image === targetUrl || p.imageUrl === targetUrl) {
      usages.push({
        entityType: "product",
        type: "Product Cover",
        entityName: `Product: ${p.name || p.id}`,
        referenceName: `${p.name || p.id}`,
        entityId: String(p.id),
        field: "cover",
      });
    }
    if (Array.isArray(p.gallery) && p.gallery.includes(targetUrl)) {
      usages.push({
        entityType: "product",
        type: "Product Gallery",
        entityName: `Product: ${p.name || p.id}`,
        referenceName: `${p.name || p.id}`,
        entityId: String(p.id),
        field: "gallery",
      });
    }
  }

  // 2. Check Offers
  const offers = (globalStore.__happieeOffers || []) as Array<Record<string, unknown>>;
  for (const o of offers) {
    if (o.bannerImage === targetUrl) {
      usages.push({
        entityType: "offer",
        type: "Offer Banner",
        entityName: `Offer: ${o.title || o.id}`,
        referenceName: `${o.title || o.id}`,
        entityId: String(o.id),
        field: "bannerImage",
      });
    }
  }

  // 3. Check Homepage sections
  const homepage = globalStore.__happieeHomepage as Record<string, Record<string, unknown>> | undefined;
  if (homepage) {
    if (homepage.hero?.image === targetUrl) {
      usages.push({
        entityType: "homepage_section",
        type: "Homepage Section",
        entityName: "Hero Section Showcase",
        referenceName: "Hero Banner",
        field: "hero.image",
      });
    }
    if (homepage.customization?.image === targetUrl) {
      usages.push({
        entityType: "homepage_section",
        type: "Homepage Section",
        entityName: "Customization Builder Feature",
        referenceName: "Customization Section",
        field: "customization.image",
      });
    }
    if (homepage.story?.image === targetUrl) {
      usages.push({
        entityType: "homepage_section",
        type: "Homepage Section",
        entityName: "Brand Story Kitchen Poster",
        referenceName: "Brand Story",
        field: "story.image",
      });
    }
    if (Array.isArray(homepage.occasions?.items)) {
      for (const occ of homepage.occasions.items) {
        if (occ.image === targetUrl) {
          usages.push({
            entityType: "homepage_section",
            type: "Homepage Section",
            entityName: `Occasions: ${occ.title}`,
            referenceName: `Occasions (${occ.title})`,
            field: "occasions.item.image",
          });
        }
      }
    }
    if (Array.isArray(homepage.instagram?.items)) {
      for (const post of homepage.instagram.items) {
        if (post.image === targetUrl) {
          usages.push({
            entityType: "homepage_section",
            type: "Homepage Section",
            entityName: `Instagram Post: ${post.id}`,
            referenceName: "Instagram Feed",
            field: "instagram.item.image",
          });
        }
      }
    }
  }

  // 4. Check Site Settings
  const settings = globalStore.__happieeSettings as Record<string, unknown> | undefined;
  if (settings) {
    if (settings.logoUrl === targetUrl) {
      usages.push({
        entityType: "settings",
        type: "Site Settings",
        entityName: "Site Settings: Primary Brand Logo",
        referenceName: "Brand Logo",
        field: "logoUrl",
      });
    }
    if (settings.mobileLogoUrl === targetUrl) {
      usages.push({
        entityType: "settings",
        type: "Site Settings",
        entityName: "Site Settings: Mobile Brand Logo",
        referenceName: "Mobile Logo",
        field: "mobileLogoUrl",
      });
    }
    if (settings.faviconUrl === targetUrl) {
      usages.push({
        entityType: "settings",
        type: "Site Settings",
        entityName: "Site Settings: Favicon",
        referenceName: "Favicon",
        field: "faviconUrl",
      });
    }
  }

  return usages;
}

export async function deleteAdminMedia(
  id: string,
  force: boolean = false
): Promise<{ success: boolean; error?: string; message?: string; inUseBy?: MediaUsage[] }> {
  const media = await getAdminMediaById(id);
  if (!media) {
    return { success: false, error: "Media item not found", message: "Media item not found." };
  }

  const usages = await checkMediaUsage(media.id);
  if (usages.length > 0 && !force) {
    return {
      success: false,
      error: "This image is currently being used across the site and cannot be deleted.",
      message: `Cannot delete image because it is currently in use in ${usages.length} location(s).`,
      inUseBy: usages,
    };
  }

  const supabase = getSupabaseServerClient();
  if (supabase) {
    // Delete file from Supabase Storage if storagePath exists
    if (media.storagePath) {
      try {
        await supabase.storage.from("happiee-media").remove([media.storagePath]);
      } catch (storageErr) {
        console.warn("[deleteAdminMedia] Supabase Storage removal warning:", storageErr);
      }
    }
    const { error } = await supabase.from("media").delete().eq("id", id);
    if (error) {
      console.error("[deleteAdminMedia] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to delete media from database: ${error.message}`);
    }
  }

  globalStore.__happieeMedia = (globalStore.__happieeMedia || []).filter(
    (m) => m.id !== id && m.url !== id && m.publicUrl !== id
  );

  return { success: true };
}

function mapSupabaseMediaToModel(row: Record<string, unknown>): MediaItem {
  return normalizeMediaItem({
    id: String(row.id),
    fileName: String(row.file_name),
    storagePath: String(row.storage_path),
    publicUrl: String(row.public_url),
    altText: String(row.alt_text || ""),
    title: String(row.title || ""),
    category: (row.category as MediaItem["category"]) || "general",
    fileSize: Number(row.file_size || 0),
    mimeType: String(row.mime_type || "image/jpeg"),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  });
}
