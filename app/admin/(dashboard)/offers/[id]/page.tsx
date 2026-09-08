import React from "react";
import { notFound } from "next/navigation";
import { getAdminOfferById, getAdminProducts } from "@/lib/data/adminStore";
import OfferForm from "@/components/admin/OfferForm";

export const revalidate = 0;

interface EditOfferPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditOfferPage({ params }: EditOfferPageProps) {
  const { id } = await params;
  const [offer, products] = await Promise.all([
    getAdminOfferById(id),
    getAdminProducts(),
  ]);

  if (!offer) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <OfferForm initialOffer={offer} products={products} mode="edit" />
    </div>
  );
}
