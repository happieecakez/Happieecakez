import React from "react";
import Link from "next/link";
import { getAdminOffers, getAdminProducts } from "@/lib/data/adminStore";
import OfferListClient from "@/components/admin/OfferListClient";
import { Plus, Tag } from "lucide-react";

export const revalidate = 0; // Fresh data on each request

export default async function AdminOffersPage() {
  const [offers, products] = await Promise.all([
    getAdminOffers(),
    getAdminProducts(),
  ]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cream-100 border border-cocoa-900/10 text-[11px] font-bold uppercase tracking-wider text-cocoa-800 mb-2">
            <Tag className="w-3 h-3 text-cocoa-600" />
            <span>Marketing & Promotions</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-cocoa-950">
            Promotional Offers
          </h2>
          <p className="text-xs sm:text-sm text-cocoa-800/80">
            Create weekend bundles, festival discounts, and special promotional badges across your bakery.
          </p>
        </div>

        <Link
          href="/admin/offers/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Offer</span>
        </Link>
      </div>

      {/* Client List with Search, Filters, Quick Toggles & Modals */}
      <OfferListClient initialOffers={offers} products={products} />
    </div>
  );
}
