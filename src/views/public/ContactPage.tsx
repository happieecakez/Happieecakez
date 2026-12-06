import React from "react";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo/structured-data";
import { CONTACT_FAQS } from "@/lib/seo/constants";
import ContactClient from "@/components/contact/ContactClient";
import { BUSINESS_CONFIG } from "@/config/business";
import type { SiteSettings } from "@/types/settings";

const fallbackSettings: SiteSettings = {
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
  seoDescription: "",
  defaultOgImage: "",
  siteKeywords: "",
  twitterCard: "summary_large_image" as const,
  googleVerification: "",
  robotsNoIndex: false,
  robotsNoFollow: false,
  canonicalBaseUrl: "https://happiee-cakez.com",
  updatedAt: "",
};

export const ContactPage: React.FC = () => {
  const { data } = useAppData();
  const settings = data?.settings || fallbackSettings;
  const brand = settings.brandName || "Happiee-Cakez";

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Contact", url: "/contact" },
    ],
    settings.canonicalBaseUrl
  );
  const faqSchema = generateFAQSchema(CONTACT_FAQS);

  return (
    <>
      <SeoHead
        title={settings.contactTitle || `Contact ${brand}`}
        description={
          settings.contactDescription ||
          "Connect with Happiee-Cakez for orders, custom creations, and bulk gifting. Quick assistance and manual order confirmation via WhatsApp."
        }
        path="/contact"
        canonicalBaseUrl={settings.canonicalBaseUrl}
      />
      <JsonLd schema={breadcrumbSchema} />
      <JsonLd schema={faqSchema} />
      <ContactClient settings={settings} />
    </>
  );
};
