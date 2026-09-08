import React from "react";
import Link from "next/link";
import { getAdminProductById, getAdminCategories } from "@/lib/data/adminStore";
import ProductForm from "@/components/admin/ProductForm";
import { ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) {
    return (
      <div className="bg-cream-50 rounded-2xl p-12 border border-cocoa-900/10 text-center space-y-4">
        <h2 className="font-serif text-xl font-semibold text-cocoa-950">
          Brownie Not Found
        </h2>
        <p className="text-xs text-cocoa-700">
          The requested brownie listing does not exist or has been removed.
        </p>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalogue</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <ProductForm initialProduct={product} categories={categories} mode="edit" />
    </div>
  );
}
