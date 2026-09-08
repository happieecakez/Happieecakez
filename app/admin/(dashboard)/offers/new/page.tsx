import React from "react";
import { getAdminProducts } from "@/lib/data/adminStore";
import OfferForm from "@/components/admin/OfferForm";

export const revalidate = 0;

export default async function NewOfferPage() {
  const products = await getAdminProducts();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <OfferForm products={products} mode="create" />
    </div>
  );
}
