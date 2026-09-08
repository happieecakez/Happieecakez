import React from "react";
import { getAdminCategories } from "@/lib/data/adminStore";
import ProductForm from "@/components/admin/ProductForm";

export const revalidate = 0;

export default async function AdminNewProductPage() {
  const categories = await getAdminCategories();

  return (
    <div>
      <ProductForm categories={categories} mode="create" />
    </div>
  );
}
