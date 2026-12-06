"use client";

import React, { useState, useMemo } from "react";
import { Product, Category } from "@/types/product";
import { Offer } from "@/types/offer";
import { ProductCard } from "@/components/products/ProductCard";
import { EmptyState } from "@/components/products/EmptyState";
import OfferBanner from "@/components/offers/OfferBanner";
import Link from "next/link";
import { WhatsAppBulkButton } from "@/components/whatsapp";
import { Search, X, Check, Sparkles, ArrowRight } from "lucide-react";
import { SelectDropdown } from "@/components/ui/SelectDropdown";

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
    <div className="bg-[#FBF9F5] min-h-screen">
      {/* Active Promotion Announcement Banner */}
      {activeOffers && activeOffers.length > 0 && (
        <OfferBanner offer={activeOffers[0]} />
      )}

      {/* Page Header & Intro Section with page-frame-background.jpg */}
      <section
        className="relative bg-[#FBF9F5] bg-no-repeat bg-cover bg-center py-12 md:py-16 border-b border-cocoa-900/10"
        style={{ backgroundImage: "url('/images/backgrounds/page-frame-background.jpg')" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,249,245,0.9)_45%,rgba(251,249,245,0.28)_100%)]"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <header className="text-center max-w-2xl mx-auto space-y-2">
            <p className="font-script text-[28px] sm:text-[34px] text-[#B95C44] leading-none">
              Freshly Baked
            </p>
            <div className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-cocoa-700">
              <span aria-hidden="true" className="text-cocoa-400">✦</span>
              <span>Our Collection</span>
              <span aria-hidden="true" className="text-cocoa-400">✦</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-cocoa-950 font-semibold tracking-tight">
              Our Brownies
            </h1>
            <p className="font-sans text-cocoa-800/85 text-sm sm:text-base leading-relaxed">
              Explore our range of handcrafted brownies.
            </p>
          </header>
        </div>
      </section>

      <div className="py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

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
              <SelectDropdown
                value={selectedWeight}
                onChange={setSelectedWeight}
                variant="pill"
                ariaLabel="Filter by weight"
                options={[
                  { value: "all", label: "All Sizes" },
                  { value: "250g", label: "250g" },
                  { value: "500g", label: "500g" },
                  { value: "1kg", label: "1kg" },
                ]}
              />

              {/* Sort Selector */}
              <SelectDropdown
                value={sortBy}
                onChange={(val) => setSortBy(val as "featured" | "name-asc" | "name-desc")}
                variant="pill"
                ariaLabel="Sort brownies"
                options={[
                  { value: "featured", label: "Sort: Featured" },
                  { value: "name-asc", label: "Sort: Name A–Z" },
                  { value: "name-desc", label: "Sort: Name Z–A" },
                ]}
              />

            </div>

          </div>

          {/* Category Filter Capsules: Centered wrapping on tablet/desktop, single scrollable row on mobile */}
          <div
            role="group"
            aria-label="Filter brownies by category"
            className="w-full max-w-full overflow-x-auto md:overflow-visible [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pt-1 pb-4 border-b border-[#E9DED4]/75"
          >
            <div className="flex flex-nowrap md:flex-wrap items-center justify-start md:justify-center gap-2.5 sm:gap-3 min-w-max md:min-w-0 px-0.5">
              {categoryTabs.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 whitespace-nowrap rounded-full border font-sans font-medium text-xs sm:text-[13.5px] tracking-[0.01em] px-4 sm:px-5 py-2 sm:py-2.5 cursor-pointer select-none transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#321B15]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F5] ${
                      isActive
                        ? "bg-[#321B15] text-[#FFF8F1] border-[#321B15] shadow-[0_2px_8px_rgba(50,27,21,0.14)]"
                        : "bg-[#FFFDF9] text-[#49352D] border-[#E9DED4] hover:bg-[#F8E9DD] hover:text-[#321B15] hover:border-[#D9C6B8]"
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
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product, index) => {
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
                  priority={index < 4}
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
