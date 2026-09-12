"use client";

import React, { useState, useMemo } from "react";
import { Product, Category } from "@/types/product";
import { Offer } from "@/types/offer";
import { ProductCard } from "@/components/products/ProductCard";
import { EmptyState } from "@/components/products/EmptyState";
import OfferBanner from "@/components/offers/OfferBanner";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WhatsAppBulkButton } from "@/components/whatsapp";
import { Search, X, Check, ArrowUpDown, Sparkles, ArrowRight } from "lucide-react";

interface BrowniesCatalogueClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  activeOffers?: Offer[];
}

export default function BrowniesCatalogueClient({
  initialProducts,
  initialCategories,
  activeOffers,
}: BrowniesCatalogueClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedWeight, setSelectedWeight] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [egglessOnly, setEgglessOnly] = useState<boolean>(false);
  const [customizableOnly, setCustomizableOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"featured" | "name-asc" | "name-desc">("featured");

  // Category filter list
  const categoryTabs = useMemo(() => {
    return [{ id: "all", name: "All Brownies" }, ...initialCategories];
  }, [initialCategories]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = initialProducts.filter((p) => p.active !== false);

    // Category filter
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }

    // Weight filter
    if (selectedWeight !== "all") {
      list = list.filter(
        (p) =>
          (p.weights && p.weights.includes(selectedWeight)) ||
          (p.variants && p.variants.some((v) => v.weight === selectedWeight))
      );
    }

    // Search query filter (name, flavours, shortDescription, categoryName)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(q)) ||
          (p.flavours && p.flavours.some((f) => f.toLowerCase().includes(q))) ||
          (p.flavourNotes && p.flavourNotes.some((fn) => fn.toLowerCase().includes(q))) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
      );
    }

    // Dietary: Eggless Available
    if (egglessOnly) {
      list = list.filter((p) => p.egglessAvailable === true);
    }

    // Customizable only
    if (customizableOnly) {
      list = list.filter((p) => p.customizable === true);
    }

    // Sorting
    if (sortBy === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "name-desc") {
      list.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      list.sort((a, b) => a.sortOrder - b.sortOrder);
    }

    return list;
  }, [initialProducts, selectedCategory, selectedWeight, searchQuery, egglessOnly, customizableOnly, sortBy]);

  const resetAllFilters = () => {
    setSelectedCategory("all");
    setSelectedWeight("all");
    setSearchQuery("");
    setEgglessOnly(false);
    setCustomizableOnly(false);
    setSortBy("featured");
  };

  const getProductOffer = (productId: string) => {
    if (!activeOffers || activeOffers.length === 0) return null;
    return activeOffers.find(
      (o) =>
        o.appliesToAll ||
        (o.applicableProductIds && o.applicableProductIds.includes(productId))
    );
  };

  return (
    <div className="bg-parchment-light min-h-screen">
      {/* Active Promotion Announcement Banner */}
      {activeOffers && activeOffers.length > 0 && (
        <OfferBanner offer={activeOffers[0]} />
      )}

      <div className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <SectionHeading
            eyebrow="HAPPIEE-CAKEZ"
            title="Brownies Worth Coming Back For."
            description="Explore handcrafted favourites, chocolate-rich classics and flavours made for every kind of craving."
            align="center"
          />

        {/* Search, Filter Bar & Controls */}
        <div className="mt-12 space-y-6">
          
          {/* Top Row: Search Input & Sorting */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-cocoa-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search flavour, nuts, or chocolate (e.g., Nutella)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 bg-cream-50 border border-cocoa-900/15 rounded-full text-xs sm:text-sm text-cocoa-950 placeholder:text-cocoa-700/60 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-cocoa-500 hover:text-cocoa-900"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sorting & Filter Pills */}
            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap justify-end">
              
              {/* Eggless filter */}
              <button
                type="button"
                onClick={() => setEgglessOnly(!egglessOnly)}
                className={`text-xs font-medium px-3.5 py-2 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                  egglessOnly
                    ? "bg-sage-100 text-sage-800 border-sage-400 font-semibold shadow-xs"
                    : "bg-cream-50 text-cocoa-800 border-cocoa-900/15 hover:bg-cream-100"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    egglessOnly ? "bg-sage-600 border-sage-600 text-white" : "border-cocoa-400"
                  }`}
                >
                  {egglessOnly && <Check className="w-2.5 h-2.5" />}
                </span>
                <span>Eggless Only</span>
              </button>

              {/* Customizable filter */}
              <button
                type="button"
                onClick={() => setCustomizableOnly(!customizableOnly)}
                className={`text-xs font-medium px-3.5 py-2 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                  customizableOnly
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                    : "bg-cream-50 text-cocoa-800 border-cocoa-900/15 hover:bg-cream-100"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    customizableOnly ? "bg-cream-50 text-cocoa-950 border-cream-50" : "border-cocoa-400"
                  }`}
                >
                  {customizableOnly && <Check className="w-2.5 h-2.5" />}
                </span>
                <span>Customizable</span>
              </button>

              {/* Size / Weight Selector */}
              <div className="relative">
                <select
                  value={selectedWeight}
                  onChange={(e) => setSelectedWeight(e.target.value)}
                  className="appearance-none bg-cream-50 border border-cocoa-900/15 rounded-full pl-3.5 pr-8 py-2 text-xs font-medium text-cocoa-900 focus:outline-none focus:ring-2 focus:ring-cocoa-700 cursor-pointer shadow-xs"
                  aria-label="Filter by weight"
                >
                  <option value="all">All Sizes</option>
                  <option value="250g">250g</option>
                  <option value="500g">500g</option>
                  <option value="1kg">1kg</option>
                </select>
                <ArrowUpDown className="w-3 h-3 text-cocoa-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Sort Selector */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "featured" | "name-asc" | "name-desc")}
                  className="appearance-none bg-cream-50 border border-cocoa-900/15 rounded-full pl-3.5 pr-8 py-2 text-xs font-medium text-cocoa-900 focus:outline-none focus:ring-2 focus:ring-cocoa-700 cursor-pointer shadow-xs"
                  aria-label="Sort brownies"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="name-asc">Sort: Name A–Z</option>
                  <option value="name-desc">Sort: Name Z–A</option>
                </select>
                <ArrowUpDown className="w-3 h-3 text-cocoa-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

            </div>

          </div>

          {/* Category Tabs: Horizontal on desktop, scrollable on mobile */}
          <div className="overflow-x-auto scrollbar-none pb-2 border-b border-cocoa-900/10">
            <div className="flex items-center gap-2 min-w-max">
              {categoryTabs.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`text-xs sm:text-sm font-medium px-4 py-2 rounded-full transition-all cursor-pointer select-none whitespace-nowrap ${
                      isActive
                        ? "bg-cocoa-900 text-cream-50 shadow-soft"
                        : "bg-cream-100 text-cocoa-800 hover:bg-cream-200"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Results Counter / Active Filters */}
        <div className="mt-6 flex items-center justify-between text-xs text-cocoa-700/80">
          <div>
            Showing <strong className="font-semibold text-cocoa-950">{filteredProducts.length}</strong> {filteredProducts.length === 1 ? "brownie" : "brownies"}
          </div>

          {(searchQuery || selectedCategory !== "all" || egglessOnly || customizableOnly || sortBy !== "featured") && (
            <button
              onClick={resetAllFilters}
              className="text-cocoa-900 underline underline-offset-2 hover:text-cocoa-700 font-medium"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const offer = getProductOffer(product.id);
              const discountLabel = offer
                ? offer.discountType === "percentage" && offer.discountValue
                  ? `${offer.discountValue}% OFF`
                  : offer.discountType === "fixed" && offer.discountValue
                  ? `₹${offer.discountValue} OFF`
                  : offer.offerType === "combo"
                  ? "Combo"
                  : "Special"
                : undefined;

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  hasOffer={Boolean(offer)}
                  offerBadge={discountLabel}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState onReset={resetAllFilters} />
        )}

        {/* Pre-order Atelier & Bulk Callout */}
        <div className="mt-16 bg-cream-100/90 rounded-2xl p-8 sm:p-10 border border-cocoa-900/15 text-center max-w-3xl mx-auto space-y-4">
          <Sparkles className="w-6 h-6 text-cocoa-800 mx-auto" />
          <h3 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
            Need bespoke letters, numbers, or bulk celebration orders?
          </h3>
          <p className="text-xs sm:text-sm text-cocoa-800/85 leading-relaxed max-w-xl mx-auto">
            All our brownies are baked fresh in small batches. For personalized letter and number slabs, bespoke boxes, or catering for party guests, enquire directly with us.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/customize"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft"
            >
              <span>Create Your Brownie</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <WhatsAppBulkButton size="md" variant="subtle" sourcePage="brownies_catalogue">
              Enquire for Bulk / Events
            </WhatsAppBulkButton>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
