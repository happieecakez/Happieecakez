import React from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductImage } from "@/components/ui/ProductImage";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ArrowRight, Leaf, Sparkles } from "lucide-react";

interface ProductCardProps {
  product: Product;
  hasOffer?: boolean;
  offerBadge?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  hasOffer,
  offerBadge,
}) => {
  return (
    <div className="bg-cream-50/90 rounded-xl border border-cocoa-900/10 overflow-hidden hover:shadow-boutique transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] flex flex-col justify-between group">
      <div>
        {/* Product Image Stage */}
        <Link
          href={`/brownies/${product.slug}`}
          prefetch={true}
          className="block relative overflow-hidden bg-cream-200"
          tabIndex={-1}
          aria-hidden="true"
        >
          <ProductImage
            src={product.image || product.imageUrl || ""}
            alt={product.imageAlt || product.name}
            aspectRatio="square"
            className="rounded-none"
          />

          {product.featured && (
            <div className="absolute top-3 left-3 bg-cocoa-900 text-cream-50 text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-soft">
              Featured
            </div>
          )}

          {product.egglessAvailable && (
            <div className="absolute top-3 right-3 bg-sage-100/90 backdrop-blur-xs text-sage-800 border border-sage-300 text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
              <Leaf className="w-2.5 h-2.5 text-sage-700" />
              <span>Eggless Opt.</span>
            </div>
          )}

          {hasOffer && (
            <div className="absolute bottom-3 left-3 bg-blush-100/95 backdrop-blur-xs text-blush-900 border border-blush-300 text-[10px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
              <Sparkles className="w-2.5 h-2.5 text-blush-700" />
              <span>{offerBadge || "Special"}</span>
            </div>
          )}
        </Link>

        {/* Card Body */}
        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-cocoa-700/80">
            <span>{product.categoryName || product.category}</span>
            <span className="font-semibold text-cocoa-900">
              {product.price ? `₹${product.price}` : product.priceLabel || "Price on enquiry"}
            </span>
          </div>

          <h3 className="font-serif text-xl text-cocoa-950 font-normal leading-snug group-hover:text-cocoa-700 transition-colors">
            <Link href={`/brownies/${product.slug}`} prefetch={true}>
              {product.name}
            </Link>
          </h3>

          <p className="text-xs text-cocoa-800/80 leading-relaxed line-clamp-2">
            {product.shortDescription || product.description}
          </p>

          {/* Configured Weights preview */}
          {product.weights && product.weights.length > 0 && (
            <div className="pt-2 flex flex-wrap gap-1 text-[10px] text-cocoa-700/70">
              {product.weights.slice(0, 3).map((w, idx) => (
                <span
                  key={idx}
                  className="bg-parchment-light px-2 py-0.5 rounded border border-cocoa-900/10"
                >
                  {w}
                </span>
              ))}
              {product.weights.length > 3 && (
                <span className="px-1 text-cocoa-500">+{product.weights.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="px-5 py-3.5 bg-cream-100/60 border-t border-cocoa-900/10 flex items-center justify-between gap-2">
        <Link
          href={`/brownies/${product.slug}`}
          className="text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 inline-flex items-center group-hover:underline underline-offset-2"
        >
          <span>View Brownie</span>
          <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <WhatsAppButton
          productOrder={{
            productName: product.name,
            weight: product.weights?.[0],
            priceShown: product.price ? `₹${product.price}` : (product.priceLabel || "Price on enquiry"),
            eggless: product.egglessAvailable,
            quantity: 1,
          }}
          sourcePage="product_card"
          size="sm"
          variant="primary"
        >
          Enquire
        </WhatsAppButton>
      </div>
    </div>
  );
};
