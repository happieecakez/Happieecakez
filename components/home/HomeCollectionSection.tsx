"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Product, Category } from "@/types/product";
import { ProductCard } from "@/components/products/ProductCard";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface HomeCollectionSectionProps {
  products: Product[];
  categories: Category[];
  eyebrow?: string;
  title?: string;
  description?: string;
}

export const HomeCollectionSection: React.FC<HomeCollectionSectionProps> = ({
  products,
  categories,
  eyebrow = "Our Signature Range",
  title = "Our Brownie Collection",
  description = "From classic fudgy to unique flavours, discover brownies that make every bite special.",
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const activeProducts = useMemo(
    () => products.filter((p) => p.active !== false),
    [products]
  );

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active !== false),
    [categories]
  );

  const visibleProducts = useMemo(() => {
    const filtered =
      selectedCategory === "all"
        ? activeProducts
        : activeProducts.filter((p) => p.categoryId === selectedCategory);
    return filtered.slice(0, 8);
  }, [activeProducts, selectedCategory]);

  return (
    <section className="py-16 md:py-20 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Centered Editorial Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="font-script text-[28px] sm:text-[32px] text-[#B95C44] leading-none">
            Small-batch handcrafted
          </p>

          <div className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-cocoa-700">
            <span aria-hidden="true" className="text-cocoa-400">✦</span>
            <span>{eyebrow}</span>
            <span aria-hidden="true" className="text-cocoa-400">✦</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-cocoa-950 font-normal tracking-tight">
            {title}
          </h2>

          <p className="text-cocoa-800/80 text-sm sm:text-base leading-relaxed">
            {description}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={cn(
              "px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border",
              selectedCategory === "all"
                ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                : "bg-white text-cocoa-800 border-cocoa-900/15 hover:border-cocoa-900/35 hover:bg-cream-50"
            )}
          >
            All
          </button>

          {activeCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={isSelected}
                className={cn(
                  "px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border",
                  isSelected
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                    : "bg-white text-cocoa-800 border-cocoa-900/15 hover:border-cocoa-900/35 hover:bg-cream-50"
                )}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* 4-Column Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="text-center py-12 text-sm text-cocoa-700/80">
            No brownies found in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 4}
              />
            ))}
          </div>
        )}

        {/* View All Link */}
        <div className="text-center pt-2">
          <Link
            href="/brownies"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cocoa-900 hover:text-cocoa-700 transition-colors"
          >
            <span>Explore Full Catalogue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
