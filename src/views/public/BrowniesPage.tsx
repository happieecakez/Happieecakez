import React from "react";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import BrowniesCatalogueClient from "@/components/products/BrowniesCatalogueClient";
import { products as fallbackProducts } from "@/data/products";
import { categories as fallbackCategories } from "@/data/categories";

export const BrowniesPage: React.FC = () => {
  const { data } = useAppData();
  const products = data?.products || fallbackProducts;
  const categories = data?.categories || fallbackCategories;
  const activeOffers = data?.activeOffers || [];
  const settings = data?.settings;
  const brand = settings?.brandName || "Happiee-Cakez";

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Brownies", url: "/brownies" },
    ],
    settings?.canonicalBaseUrl
  );

  return (
    <>
      <SeoHead
        title={`Brownies | ${brand}`}
        description="Explore our complete collection of handmade brownies, signature creations, classic flavours, eggless selections, and customizable party slabs."
        path="/brownies"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
      />
      <JsonLd schema={breadcrumbSchema} />
      <BrowniesCatalogueClient
        initialProducts={products}
        initialCategories={categories}
        activeOffers={activeOffers}
      />
    </>
  );
};
