import React from "react";
import type { Metadata } from "next";
import { getProducts, getCategories } from "@/lib/data/products";
import { getActiveOffers } from "@/lib/data/adminStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import BrowniesCatalogueClient from "@/components/products/BrowniesCatalogueClient";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: `Brownies | ${brand}`,
      description:
        "Explore our complete collection of handmade brownies, signature creations, classic flavours, eggless selections, and customizable party slabs.",
      path: "/brownies",
    },
    settings
  );
}

export default async function BrowniesCataloguePage() {
  const [products, categories, activeOffers, settings] = await Promise.all([
    getProducts(),
    getCategories(),
    getActiveOffers(),
    getSiteSettings(),
  ]);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Brownies", url: "/brownies" },
  ], settings.canonicalBaseUrl);

  return (
    <>
      <JsonLd schema={breadcrumbSchema} />
      <BrowniesCatalogueClient
        initialProducts={products}
        initialCategories={categories}
        activeOffers={activeOffers}
      />
    </>
  );
}
