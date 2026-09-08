import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { CONTACT_FAQS } from "@/lib/seo/constants";
import ContactClient from "@/components/contact/ContactClient";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: settings.contactTitle || `Contact ${brand}`,
      description:
        settings.contactDescription ||
        "Connect with Happiee-Cakez for orders, custom creations, and bulk gifting. Quick assistance and manual order confirmation via WhatsApp.",
      path: "/contact",
    },
    settings
  );
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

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
      <JsonLd schema={breadcrumbSchema} />
      <JsonLd schema={faqSchema} />
      <ContactClient settings={settings} />
    </>
  );
}
