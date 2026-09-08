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
import { getSupabaseClient } from "@/lib/supabase/client";

// Global in-memory cache for seamless local dev & fallback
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

export async function getCustomizationStyles(): Promise<BrownieStyle[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("customization_styles")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {}
  }
  return [...(store.__happieeStyles || [])]
    .filter((s) => s.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminCustomizationStyles(): Promise<BrownieStyle[]> {
  return [...(store.__happieeStyles || [])].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCustomizationFlavours(): Promise<CustomizationFlavour[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("customization_flavours")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {}
  }
  return [...(store.__happieeFlavours || [])]
    .filter((f) => f.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminCustomizationFlavours(): Promise<CustomizationFlavour[]> {
  return [...(store.__happieeFlavours || [])].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCustomizationToppings(): Promise<CustomizationTopping[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("customization_toppings")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {}
  }
  return [...(store.__happieeToppings || [])]
    .filter((t) => t.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminCustomizationToppings(): Promise<CustomizationTopping[]> {
  return [...(store.__happieeToppings || [])].sort((a, b) => a.sortOrder - b.sortOrder);
}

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
    // Return toppings that recommend this flavour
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
  const index = store.__happieeFlavours?.findIndex((f) => f.id === id) ?? -1;
  if (index === -1) return null;

  const current = store.__happieeFlavours![index];
  const updated = { ...current, ...updates };
  store.__happieeFlavours![index] = updated;

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("customization_flavours").upsert(updated);
    } catch {}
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

  store.__happieeFlavours = [...(store.__happieeFlavours || []), newFlavour];

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("customization_flavours").insert(newFlavour);
    } catch {}
  }
  return newFlavour;
}

export async function updateCustomizationTopping(
  id: string,
  updates: Partial<CustomizationTopping>
): Promise<CustomizationTopping | null> {
  const index = store.__happieeToppings?.findIndex((t) => t.id === id) ?? -1;
  if (index === -1) return null;

  const current = store.__happieeToppings![index];
  const updated = { ...current, ...updates };
  store.__happieeToppings![index] = updated;

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("customization_toppings").upsert(updated);
    } catch {}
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
    sortOrder: data.sortOrder || (store.__happieeToppings?.length || 0) + 1,
    active: data.active !== undefined ? data.active : true,
  };

  store.__happieeToppings = [...(store.__happieeToppings || []), newTopping];

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("customization_toppings").insert(newTopping);
    } catch {}
  }
  return newTopping;
}

export async function updateCustomizationStyle(
  id: string,
  updates: Partial<BrownieStyle>
): Promise<BrownieStyle | null> {
  const index = store.__happieeStyles?.findIndex((s) => s.id === id) ?? -1;
  if (index === -1) return null;

  const current = store.__happieeStyles![index];
  const updated = { ...current, ...updates };
  store.__happieeStyles![index] = updated;

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("customization_styles").upsert(updated);
    } catch {}
  }
  return updated;
}
