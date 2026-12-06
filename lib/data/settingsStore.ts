import { cache } from "react";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { SiteSettings } from "@/types/settings";
import { BUSINESS_CONFIG } from "@/config/business";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/diagnostics";

const globalStore = globalThis as unknown as {
  __happieeSettings?: SiteSettings;
};

export const defaultSiteSettings: SiteSettings = {
  brandName: BUSINESS_CONFIG.name,
  tagline: BUSINESS_CONFIG.tagline,
  phone: BUSINESS_CONFIG.phone,
  phoneDisplay: BUSINESS_CONFIG.phoneDisplay,
  whatsappNumber: BUSINESS_CONFIG.whatsappNumber,
  instagramHandle: BUSINESS_CONFIG.instagram,
  instagramUrl: BUSINESS_CONFIG.instagramUrl,
  email: BUSINESS_CONFIG.email,
  address: BUSINESS_CONFIG.location,
  operatingHours: BUSINESS_CONFIG.kitchenHours,
  preorderNotice: "Freshly baked in small batches. Custom letters & numbers require 24–48 hours advance notice.",
  locationNote: "Handcrafted with premium couverture chocolate & delivered fresh.",
  timezone: "Asia/Kolkata",
  logoUrl: "",
  mobileLogoUrl: "",
  faviconUrl: "",
  seoTitle: "Happiee-Cakez | Brownies & Custom Brownie Cakes",
  seoDescription:
    "Handmade chocolate brownies, signature creations, and custom letter & number celebration brownies baked fresh in small batches. Enquire on WhatsApp.",
  defaultOgImage:
    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&h=630&q=85",
  siteKeywords:
    "brownies, handmade brownies, chocolate brownies, custom brownies, eggless brownies, brownie gift box, Happiee-Cakez",
  twitterCard: "summary_large_image",
  googleVerification: "",
  robotsNoIndex: false,
  robotsNoFollow: false,
  canonicalBaseUrl: "https://happiee-cakez.com",
  homepageTitle: "Happiee-Cakez | Brownies & Custom Brownie Cakes",
  homepageDescription:
    "Handmade chocolate brownies, signature creations, and custom letter & number celebration brownies baked fresh in small batches. Enquire on WhatsApp.",
  aboutTitle: "About Happiee-Cakez | Handmade Brownies",
  aboutDescription:
    "The story behind Happiee-Cakez. Pure couverture chocolate, slow-baked fudgy textures, and handcrafted happiness in every batch.",
  contactTitle: "Contact Happiee-Cakez",
  contactDescription:
    "Connect with Happiee-Cakez for orders, custom creations, and bulk gifting. Quick assistance and manual order confirmation via WhatsApp.",
  customizeTitle: "Customize Your Brownie | Happiee-Cakez",
  customizeDescription:
    "Create your custom celebration brownie. Choose styles, flavours, weights, letters, numbers, and eggless options with easy WhatsApp enquiry.",
  updatedAt: new Date().toISOString(),
};

if (!globalStore.__happieeSettings) {
  globalStore.__happieeSettings = { ...defaultSiteSettings };
}

export async function getSiteSettingsUncached(): Promise<SiteSettings> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("data")
        .eq("id", "current")
        .maybeSingle();
      if (!error && data && data.data) {
        return { ...defaultSiteSettings, ...(data.data as Partial<SiteSettings>) };
      }
      if (error) {
        logSupabaseError("getSiteSettings", error);
      }
    } catch (err) {
      logSupabaseError("getSiteSettings", err);
    }
  }

  return { ...defaultSiteSettings, ...(globalStore.__happieeSettings || {}) };
}

const getCachedSiteSettings = unstable_cache(
  async () => getSiteSettingsUncached(),
  ["public-site-settings"],
  { revalidate: 300, tags: ["site-settings"] }
);

export const getSiteSettings = cache(async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return await getCachedSiteSettings();
  } catch {
    return getSiteSettingsUncached();
  }
});

export async function updateSiteSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSiteSettingsUncached();
  const updated: SiteSettings = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("site_settings").upsert({
        id: "current",
        data: updated,
        updated_at: updated.updatedAt,
      });
      if (error) {
        logSupabaseError("updateSiteSettings", error);
        throw new Error(`Failed to save site settings: ${error.message}`);
      }
    } catch (err) {
      logSupabaseError("updateSiteSettings", err);
      throw err;
    }
  }

  try {
    revalidateTag("site-settings");
    revalidatePath("/", "layout");
  } catch {}

  globalStore.__happieeSettings = updated;
  return updated;
}
