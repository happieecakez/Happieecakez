import { cache } from "react";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  WeightOption,
  OccasionOption,
  AddOnOption,
} from "@/types/customization";
import {
  visualBrownieStyles,
  visualFlavours,
  visualToppings,
  visualOccasions,
} from "@/data/customizationAssets";
import { weightOptions, customizationAddOns } from "@/data/customization";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/diagnostics";

// Global in-memory cache for fallback when Supabase is unconfigured
type GlobalCustomizationStore = {
  __happieeStyles?: BrownieStyle[];
  __happieeFlavours?: CustomizationFlavour[];
  __happieeToppings?: CustomizationTopping[];
  __happieeOccasions?: OccasionOption[];
};

const store = globalThis as unknown as GlobalCustomizationStore;

if (!store.__happieeStyles) {
  store.__happieeStyles = [...visualBrownieStyles];
}
if (!store.__happieeFlavours) {
  store.__happieeFlavours = [...visualFlavours];
}
if (!store.__happieeToppings) {
  store.__happieeToppings = [...visualToppings];
}
if (!store.__happieeOccasions) {
  store.__happieeOccasions = [...visualOccasions];
}

// ==========================================
// 1. CUSTOMIZATION READ OPERATIONS
// ==========================================

export const getCustomizationStyles = cache(async function getCustomizationStyles(): Promise<BrownieStyle[]> {
  const all = await getAdminCustomizationStyles();
  return all.filter((s) => s.active).sort((a, b) => a.sortOrder - b.sortOrder);
});

export const getAdminCustomizationStyles = cache(async function getAdminCustomizationStyles(): Promise<BrownieStyle[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("customization_styles")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped = data.map(mapSupabaseStyleToModel);
        store.__happieeStyles = mapped;
        return mapped;
      }
      if (error) {
        logSupabaseError("getAdminCustomizationStyles", error);
      }
    } catch (err) {
      logSupabaseError("getAdminCustomizationStyles", err);
    }
  }

  return [...(store.__happieeStyles || visualBrownieStyles)].sort((a, b) => a.sortOrder - b.sortOrder);
});

export const getCustomizationFlavours = cache(async function getCustomizationFlavours(): Promise<CustomizationFlavour[]> {
  const all = await getAdminCustomizationFlavours();
  return all.filter((f) => f.active).sort((a, b) => a.sortOrder - b.sortOrder);
});

export const getAdminCustomizationFlavours = cache(async function getAdminCustomizationFlavours(): Promise<CustomizationFlavour[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("customization_flavours")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped = data.map(mapSupabaseFlavourToModel);
        store.__happieeFlavours = mapped;
        return mapped;
      }
      if (error) {
        logSupabaseError("getAdminCustomizationFlavours", error);
      }
    } catch (err) {
      logSupabaseError("getAdminCustomizationFlavours", err);
    }
  }

  return [...(store.__happieeFlavours || visualFlavours)].sort((a, b) => a.sortOrder - b.sortOrder);
});

export const getCustomizationToppings = cache(async function getCustomizationToppings(): Promise<CustomizationTopping[]> {
  const all = await getAdminCustomizationToppings();
  return all.filter((t) => t.active).sort((a, b) => a.sortOrder - b.sortOrder);
});

export const getAdminCustomizationToppings = cache(async function getAdminCustomizationToppings(): Promise<CustomizationTopping[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("customization_toppings")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped = data.map(mapSupabaseToppingToModel);
        store.__happieeToppings = mapped;
        return mapped;
      }
      if (error) {
        logSupabaseError("getAdminCustomizationToppings", error);
      }
    } catch (err) {
      logSupabaseError("getAdminCustomizationToppings", err);
    }
  }

  return [...(store.__happieeToppings || visualToppings)].sort((a, b) => a.sortOrder - b.sortOrder);
});

export async function getCompatibleToppings(styleId: string): Promise<CustomizationTopping[]> {
  const allToppings = await getCustomizationToppings();
  if (!styleId) return allToppings;

  return allToppings.filter(
    (t) => !t.compatibleStyles || t.compatibleStyles.length === 0 || t.compatibleStyles.includes(styleId)
  );
}

export async function getRecommendedToppingsForFlavour(flavourId: string): Promise<CustomizationTopping[]> {
  const [flavours, allToppings] = await Promise.all([
    getCustomizationFlavours(),
    getCustomizationToppings(),
  ]);

  const flavour = flavours.find((f) => f.id === flavourId);
  if (!flavour || !flavour.recommendedToppingIds || flavour.recommendedToppingIds.length === 0) {
    return allToppings.filter((t) => t.recommendedFlavourIds?.includes(flavourId));
  }

  return allToppings.filter(
    (t) =>
      flavour.recommendedToppingIds?.includes(t.id) ||
      t.recommendedFlavourIds?.includes(flavourId)
  );
}

export async function getOccasions(): Promise<OccasionOption[]> {
  return [...(store.__happieeOccasions || [])]
    .filter((o) => o.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getWeightOptions(styleId?: string): Promise<WeightOption[]> {
  const allWeights = weightOptions
    .filter((w) => w.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (!styleId) return allWeights;

  const styles = await getCustomizationStyles();
  const style = styles.find((s) => s.id === styleId);
  if (!style || !style.supportedWeights || style.supportedWeights.length === 0) {
    return allWeights;
  }

  return allWeights.filter((w) => style.supportedWeights.includes(w.id));
}

export async function getCustomizationAddOns(): Promise<AddOnOption[]> {
  return customizationAddOns.filter((a) => a.active).sort((a, b) => a.sortOrder - b.sortOrder);
}

// ==========================================
// 2. ADMIN CRUD OPERATIONS
// ==========================================

export async function updateCustomizationFlavour(
  id: string,
  updates: Partial<CustomizationFlavour>
): Promise<CustomizationFlavour | null> {
  const supabase = getSupabaseServerClient();
  let current: CustomizationFlavour | null = null;

  if (supabase) {
    const { data: dbItem } = await supabase.from("customization_flavours").select("*").eq("id", id).maybeSingle();
    if (dbItem) {
      current = mapSupabaseFlavourToModel(dbItem);
    }
  }

  if (!current) {
    current = store.__happieeFlavours?.find((f) => f.id === id) || null;
  }

  if (!current) {
    throw new Error(`Customization flavour ${id} not found`);
  }

  const updated: CustomizationFlavour = { ...current, ...updates };

  if (supabase) {
    const { error } = await supabase
      .from("customization_flavours")
      .upsert(mapModelToSupabaseFlavour(updated));

    if (error) {
      console.error("[updateCustomizationFlavour] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to update flavour in database: ${error.message}`);
    }
  }

  const index = store.__happieeFlavours?.findIndex((f) => f.id === id) ?? -1;
  if (index !== -1) {
    store.__happieeFlavours![index] = updated;
  } else {
    store.__happieeFlavours = [...(store.__happieeFlavours || []), updated];
  }

  return updated;
}

export async function createCustomizationFlavour(
  data: Partial<CustomizationFlavour>
): Promise<CustomizationFlavour> {
  const id = data.id || `flavour-${Date.now().toString(36)}`;
  const newFlavour: CustomizationFlavour = {
    id,
    name: data.name || "New Artisan Flavour",
    description: data.description || "",
    tastingNotes: data.tastingNotes || ["Handmade", "Gourmet"],
    image: data.image || "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80",
    previewLayerUrl: data.previewLayerUrl,
    colorHint: data.colorHint || "#3d2314",
    recommendedToppingIds: data.recommendedToppingIds || [],
    isCustom: Boolean(data.isCustom),
    sortOrder: data.sortOrder || (store.__happieeFlavours?.length || 0) + 1,
    active: data.active !== undefined ? data.active : true,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("customization_flavours").insert(mapModelToSupabaseFlavour(newFlavour));
    if (error) {
      console.error("[createCustomizationFlavour] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to create flavour in database: ${error.message}`);
    }
  }

  store.__happieeFlavours = [...(store.__happieeFlavours || []), newFlavour];
  return newFlavour;
}

export async function updateCustomizationTopping(
  id: string,
  updates: Partial<CustomizationTopping>
): Promise<CustomizationTopping | null> {
  const supabase = getSupabaseServerClient();
  let current: CustomizationTopping | null = null;

  if (supabase) {
    const { data: dbItem } = await supabase.from("customization_toppings").select("*").eq("id", id).maybeSingle();
    if (dbItem) {
      current = mapSupabaseToppingToModel(dbItem);
    }
  }

  if (!current) {
    current = store.__happieeToppings?.find((t) => t.id === id) || null;
  }

  if (!current) {
    throw new Error(`Customization topping ${id} not found`);
  }

  const updated: CustomizationTopping = { ...current, ...updates };

  if (supabase) {
    const { error } = await supabase
      .from("customization_toppings")
      .upsert(mapModelToSupabaseTopping(updated));

    if (error) {
      console.error("[updateCustomizationTopping] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to update topping in database: ${error.message}`);
    }
  }

  const index = store.__happieeToppings?.findIndex((t) => t.id === id) ?? -1;
  if (index !== -1) {
    store.__happieeToppings![index] = updated;
  } else {
    store.__happieeToppings = [...(store.__happieeToppings || []), updated];
  }

  return updated;
}

export async function createCustomizationTopping(
  data: Partial<CustomizationTopping>
): Promise<CustomizationTopping> {
  const id = data.id || `topping-${Date.now().toString(36)}`;
  const newTopping: CustomizationTopping = {
    id,
    name: data.name || "New Gourmet Topping",
    slug: data.slug || id,
    description: data.description || "",
    category: data.category || "crunch",
    image: data.image || "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=500&q=80",
    previewLayerUrl: data.previewLayerUrl,
    compatibleStyles: data.compatibleStyles || ["classic-brownie", "brownie-box"],
    recommendedFlavourIds: data.recommendedFlavourIds || [],
    priceAdjustment: data.priceAdjustment !== undefined ? data.priceAdjustment : null,
    sortOrder: data.sortOrder || (store.__happieeToppings?.length || 0) + 1,
    active: data.active !== undefined ? data.active : true,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("customization_toppings").insert(mapModelToSupabaseTopping(newTopping));
    if (error) {
      console.error("[createCustomizationTopping] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to create topping in database: ${error.message}`);
    }
  }

  store.__happieeToppings = [...(store.__happieeToppings || []), newTopping];
  return newTopping;
}

export async function updateCustomizationStyle(
  id: string,
  updates: Partial<BrownieStyle>
): Promise<BrownieStyle | null> {
  const supabase = getSupabaseServerClient();
  let current: BrownieStyle | null = null;

  if (supabase) {
    const { data: dbItem } = await supabase.from("customization_styles").select("*").eq("id", id).maybeSingle();
    if (dbItem) {
      current = mapSupabaseStyleToModel(dbItem);
    }
  }

  if (!current) {
    current = store.__happieeStyles?.find((s) => s.id === id) || null;
  }

  if (!current) {
    throw new Error(`Customization style ${id} not found`);
  }

  const updated: BrownieStyle = { ...current, ...updates };

  if (supabase) {
    const { error } = await supabase
      .from("customization_styles")
      .upsert(mapModelToSupabaseStyle(updated));

    if (error) {
      console.error("[updateCustomizationStyle] Supabase error:", error.message, error.hint);
      throw new Error(`Failed to update style in database: ${error.message}`);
    }
  }

  const index = store.__happieeStyles?.findIndex((s) => s.id === id) ?? -1;
  if (index !== -1) {
    store.__happieeStyles![index] = updated;
  } else {
    store.__happieeStyles = [...(store.__happieeStyles || []), updated];
  }

  return updated;
}

// ==========================================
// MAPPERS (CamelCase <-> Snake_case)
// ==========================================

export function mapSupabaseStyleToModel(row: Record<string, unknown>): BrownieStyle {
  return {
    id: String(row.id),
    name: String(row.name),
    tagline: String(row.tagline || row.subtitle || row.name || "Artisanal handcrafted brownie"),
    description: String(row.description || ""),
    image: String(row.image),
    basePreviewImage: row.preview_base_url ? String(row.preview_base_url) : String(row.image),
    aspectRatio: String(row.aspect_ratio || "1:1"),
    supportedWeights: Array.isArray(row.supported_weights) && row.supported_weights.length > 0 ? row.supported_weights.map(String) : ["weight-500g", "weight-1kg"],
    supportsEggless: row.supports_eggless !== undefined ? Boolean(row.supports_eggless) : true,
    supportsLetters: Boolean(row.supports_letters || row.requires_letter_text),
    supportsNumbers: Boolean(row.supports_numbers || row.requires_number_text),
    supportsMultipleFlavours: Boolean(row.supports_multiple_flavours),
    supportsQuantity: Boolean(row.supports_quantity),
    minQuantity: row.min_quantity ? Number(row.min_quantity) : undefined,
    sortOrder: Number(row.sort_order || 1),
    active: Boolean(row.active),
  };
}

export function mapModelToSupabaseStyle(s: BrownieStyle): Record<string, unknown> {
  return {
    id: s.id,
    name: s.name,
    tagline: s.tagline || null,
    description: s.description,
    image: s.image,
    aspect_ratio: s.aspectRatio || "1:1",
    supported_weights: s.supportedWeights || [],
    supports_eggless: Boolean(s.supportsEggless),
    supports_letters: Boolean(s.supportsLetters),
    supports_numbers: Boolean(s.supportsNumbers),
    supports_multiple_flavours: Boolean(s.supportsMultipleFlavours),
    supports_quantity: Boolean(s.supportsQuantity),
    min_quantity: s.minQuantity || null,
    active: s.active !== undefined ? Boolean(s.active) : true,
    sort_order: s.sortOrder,
  };
}

export function mapSupabaseFlavourToModel(row: Record<string, unknown>): CustomizationFlavour {
  return {
    id: String(row.id),
    name: String(row.name),
    description: String(row.description || ""),
    colorHint: String(row.color_hint || "#3d2314"),
    tastingNotes: Array.isArray(row.tasting_notes) ? row.tasting_notes.map(String) : [],
    image: String(row.image),
    previewLayerUrl: row.preview_layer_url ? String(row.preview_layer_url) : undefined,
    recommendedToppingIds: Array.isArray(row.recommended_topping_ids) ? row.recommended_topping_ids.map(String) : [],
    isCustom: Boolean(row.is_custom),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order || 1),
  };
}

export function mapModelToSupabaseFlavour(f: CustomizationFlavour): Record<string, unknown> {
  return {
    id: f.id,
    name: f.name,
    description: f.description,
    color_hint: f.colorHint,
    tasting_notes: f.tastingNotes || [],
    image: f.image,
    preview_layer_url: f.previewLayerUrl || null,
    recommended_topping_ids: f.recommendedToppingIds || [],
    is_custom: Boolean(f.isCustom),
    active: f.active !== undefined ? Boolean(f.active) : true,
    sort_order: f.sortOrder,
  };
}

export function mapSupabaseToppingToModel(row: Record<string, unknown>): CustomizationTopping {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug || row.id),
    description: String(row.description || ""),
    category: (row.category as CustomizationTopping["category"]) || "crunch",
    image: String(row.image),
    previewLayerUrl: row.preview_layer_url ? String(row.preview_layer_url) : undefined,
    compatibleStyles: Array.isArray(row.compatible_styles) ? row.compatible_styles.map(String) : [],
    recommendedFlavourIds: Array.isArray(row.recommended_flavour_ids) ? row.recommended_flavour_ids.map(String) : [],
    priceAdjustment:
      row.price_adjustment !== null && row.price_adjustment !== undefined
        ? Number(row.price_adjustment)
        : row.price !== null && row.price !== undefined
        ? Number(row.price)
        : null,
    sortOrder: Number(row.sort_order || 1),
    active: Boolean(row.active),
  };
}

export function mapModelToSupabaseTopping(t: CustomizationTopping): Record<string, unknown> {
  return {
    id: t.id,
    name: t.name,
    slug: t.slug || t.id,
    description: t.description,
    category: t.category,
    image: t.image,
    preview_layer_url: t.previewLayerUrl || null,
    compatible_styles: t.compatibleStyles || [],
    recommended_flavour_ids: t.recommendedFlavourIds || [],
    price_adjustment: t.priceAdjustment ?? 0,
    sort_order: t.sortOrder,
    active: t.active !== undefined ? Boolean(t.active) : true,
  };
}
