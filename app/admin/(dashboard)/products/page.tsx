import React from "react";
import { getAdminProducts, getAdminCategories } from "@/lib/data/adminStore";
import ProductListClient from "@/components/admin/ProductListClient";

export const revalidate = 0; // Fresh product data

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

  return (
    <div className="space-y-6">
      <ProductListClient initialProducts={products} categories={categories} />
    </div>
  );
}
