import { SiteSettings } from "@/types/settings";
import { BUSINESS_CONFIG } from "@/config/business";

export const siteSettings: SiteSettings = {
  brandName: BUSINESS_CONFIG.name,
  tagline: BUSINESS_CONFIG.tagline,
  phone: BUSINESS_CONFIG.phone,
  phoneDisplay: BUSINESS_CONFIG.phoneDisplay,
  whatsappNumber: BUSINESS_CONFIG.phoneIntl,
  instagramHandle: BUSINESS_CONFIG.instagram,
  instagramUrl: BUSINESS_CONFIG.instagramUrl,
  operatingHours: "Pre-orders: 10:00 AM – 8:00 PM",
  preorderNotice: "Freshly baked in small batches. Custom letters & numbers require 24–48 hours advance notice.",
  locationNote: "Handcrafted with premium couverture chocolate & delivered fresh.",
};
