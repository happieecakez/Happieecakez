import React from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductImage } from "@/components/ui/ProductImage";
import { ArrowRight, Sparkles } from "lucide-react";

interface ProductCardProps {
  product: Product;
  hasOffer?: boolean;
  offerBadge?: string;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  hasOffer,
  offerBadge,
  priority = false,
}) => {
  const priceDisplay = product.price
    ? `₹${product.price}`
    : product.priceLabel || "Price on enquiry";

  return (
    <Link
      href={`/brownies/${product.slug}`}
      prefetch={true}
      className="group bg-white rounded-2xl border border-cocoa-900/10 shadow-soft hover:shadow-elevated transition-all duration-300 ease-out hover:-translate-y-1 overflow-hidden flex flex-col justify-between"
    >
      <div>
        {/* Product Image Stage */}
        <div className="relative overflow-hidden bg-cream-100">
          <ProductImage
            src={product.image || product.imageUrl || ""}
            alt={product.imageAlt || product.name}
            aspectRatio="square"
            priority={priority}
            className="rounded-none"
          />

          {hasOffer && (
            <div className="absolute top-3 left-3 bg-blush-100/95 backdrop-blur-xs text-cocoa-950 border border-blush-300 text-[10px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
              <Sparkles className="w-2.5 h-2.5 text-blush-600" />
              <span>{offerBadge || "Special"}</span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5 space-y-1.5">
          <h3 className="font-serif text-[20px] sm:text-[22px] text-cocoa-950 font-medium leading-snug group-hover:text-cocoa-700 transition-colors line-clamp-1">
            {product.name}
          </h3>

          <p className="text-xs text-cocoa-700/80 leading-relaxed line-clamp-2 min-h-[2.25rem]">
            {product.shortDescription || product.description}
          </p>
        </div>
      </div>

      {/* Bottom Price & Arrow Row */}
      <div className="px-4 sm:px-5 pb-4 pt-1 flex items-center justify-between gap-2">
        <span className="font-sans text-base sm:text-lg font-bold text-cocoa-950">
          {priceDisplay}
        </span>

        <span
          aria-hidden="true"
          className="w-8 h-8 rounded-full border border-cocoa-900/20 flex items-center justify-center text-cocoa-900 group-hover:bg-cocoa-900 group-hover:text-cream-50 group-hover:border-cocoa-900 transition-colors"
        >
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
};
