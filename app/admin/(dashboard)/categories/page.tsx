import React from "react";
import { getAdminCategories, getAdminProducts } from "@/lib/data/adminStore";
import CategoryManagerClient from "@/components/admin/CategoryManagerClient";

export const revalidate = 0;

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([
    getAdminCategories(),
    getAdminProducts(),
  ]);

  return (
    <div>
      <CategoryManagerClient initialCategories={categories} products={products} />
    </div>
  );
}
