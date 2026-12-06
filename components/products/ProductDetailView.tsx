"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types/product";
import { Offer } from "@/types/offer";
import { ProductImage } from "@/components/ui/ProductImage";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import {
  Minus,
  Plus,
  Leaf,
  Sparkles,
  Check,
  ArrowRight,
} from "lucide-react";

interface ProductDetailViewProps {
  product: Product;
  activeOffer?: Offer;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  activeOffer,
}) => {
  // Gallery state
  const images = product.gallery && product.gallery.length > 0
    ? product.gallery
    : [product.image || product.imageUrl || ""];
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Options state
  const availableWeights = product.weights || product.weightOptions || [];
  const [selectedWeight, setSelectedWeight] = useState<string>(
    availableWeights.length > 0 ? availableWeights[0] : ""
  );
  const [isEggless, setIsEggless] = useState<boolean>(product.egglessAvailable);
  const [quantity, setQuantity] = useState<number>(1);

  // Derive current variant
  const selectedVariant = product.variants?.find((v) => v.weight === selectedWeight);

  // Dynamic price calculation based on selected weight
  let displayedPriceText = "";
  let isAvailable = product.active !== false;

  if (selectedVariant) {
    if (selectedVariant.available === false) {
      isAvailable = false;
    }
    if (selectedVariant.price !== null && selectedVariant.price !== undefined) {
      displayedPriceText = `₹${selectedVariant.price}`;
    } else {
      displayedPriceText = selectedVariant.priceLabel || "Price on enquiry";
    }
  } else if (product.price !== null && product.price !== undefined) {
    displayedPriceText = `₹${product.price}`;
  } else {
    displayedPriceText = product.priceLabel || "Price on enquiry";
  }

  const incrementQty = () => setQuantity((prev) => prev + 1);
  const decrementQty = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleQtyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1) {
      setQuantity(val);
    }
  };

  const productOrder = {
    productName: product.name,
    weight: selectedWeight || undefined,
    priceShown: displayedPriceText,
    eggless: product.egglessAvailable ? isEggless : undefined,
    quantity,
    offerName: activeOffer ? activeOffer.title : undefined,
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          
          {/* Main Large Image */}
          <div className="relative bg-cream-50 p-3 sm:p-4 rounded-2xl border-2 border-cocoa-900/15 shadow-boutique">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-cream-200">
              <ProductImage
                src={images[selectedImageIndex] || images[0]}
                alt={`${product.name} - View ${selectedImageIndex + 1}`}
                aspectRatio="square"
                priority={true}
                className="w-full h-full rounded-none"
              />
            </div>

            {product.featured && (
              <div className="absolute top-6 left-6 bg-cocoa-900 text-cream-50 text-[11px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full shadow-soft">
                Featured Specialty
              </div>
            )}
          </div>

          {/* Thumbnails Navigation (if multiple images exist) */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                    selectedImageIndex === idx
                      ? "border-cocoa-900 ring-2 ring-cocoa-900/20"
                      : "border-cocoa-900/20 opacity-70 hover:opacity-100"
                  }`}
                  aria-label={`Select photo ${idx + 1}`}
                >
                  <ProductImage
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    aspectRatio="square"
                    className="w-full h-full rounded-none"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Quality & Craftsmanship Reassurance */}
          <div className="p-4 bg-cream-100/70 rounded-xl border border-cocoa-900/10 space-y-2 text-xs text-cocoa-800/80">
            <div className="flex items-center gap-2 font-serif text-sm font-semibold text-cocoa-950">
              <Sparkles className="w-4 h-4 text-cocoa-800" />
              <span>Happiee-Cakez Bakery Guarantee</span>
            </div>
            <p>
              Freshly baked in small batches with 100% genuine couverture chocolate. Please pre-order 24 hours in advance for fresh kitchen dispatch.
            </p>
          </div>

        </div>

        {/* Right Column: Product Info & Interactive Selectors */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Category & Status Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-cocoa-700 bg-cream-200/90 px-3 py-1 rounded-full border border-cocoa-900/10">
              {product.categoryName || product.category}
            </span>

            {product.egglessAvailable && (
              <span className="inline-flex items-center gap-1 bg-sage-100 text-sage-800 border border-sage-300 text-xs font-medium px-2.5 py-1 rounded-full">
                <Leaf className="w-3 h-3 text-sage-700" />
                <span>Eggless Option Available</span>
              </span>
            )}
          </div>

          {/* Heading (Single H1) */}
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cocoa-950 font-normal leading-tight tracking-tight">
            {product.name}
          </h1>

          {product.shortDescription && (
            <p className="font-serif italic text-base sm:text-lg text-cocoa-800">
              &ldquo;{product.shortDescription}&rdquo;
            </p>
          )}

          {/* Price Label (Dynamic per weight) */}
          <div className="flex items-center gap-3 pt-1">
            <span className="font-serif text-2xl sm:text-3xl font-semibold text-cocoa-950">
              {displayedPriceText}
            </span>
            <span className="text-xs text-cocoa-700/80 uppercase tracking-wider font-medium">
              {isAvailable ? "• Direct WhatsApp Order" : "• Enquire on WhatsApp for Availability"}
            </span>
          </div>

          {/* Active Promotional Offer Callout */}
          {activeOffer && (
            <div className="p-3.5 bg-blush-50 border border-blush-200/80 rounded-xl space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 bg-blush-200 text-cocoa-950 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-blush-700" />
                  <span>
                    {activeOffer.discountType === "percentage" && activeOffer.discountValue
                      ? `${activeOffer.discountValue}% OFF`
                      : activeOffer.discountType === "fixed" && activeOffer.discountValue
                      ? `₹${activeOffer.discountValue} OFF`
                      : activeOffer.offerType === "combo"
                      ? "Combo Offer"
                      : "Special Offer"}
                  </span>
                </span>
                <Link
                  href={`/offers/${activeOffer.slug}`}
                  className="font-serif text-sm font-semibold text-cocoa-950 hover:underline"
                >
                  {activeOffer.title} &rarr;
                </Link>
              </div>
              <p className="text-xs text-cocoa-800/80 leading-relaxed">
                {activeOffer.shortDescription || activeOffer.description}
              </p>
            </div>
          )}

          <OrnamentalDivider className="justify-start my-2" />

          {/* Description */}
          <p className="text-cocoa-800/85 text-sm sm:text-base leading-relaxed">
            {product.description}
          </p>

          {/* Tasting / Texture Notes */}
          {product.flavourNotes && product.flavourNotes.length > 0 && (
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-cocoa-900 block mb-2">
                Tasting & Texture Profile:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {product.flavourNotes.map((note, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center text-xs bg-cream-200/90 text-cocoa-900 px-3 py-1 rounded-full border border-cocoa-900/10 font-medium"
                  >
                    <Check className="w-3 h-3 text-cocoa-700 mr-1.5" />
                    {note}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Option 1: Weight Selector */}
          {availableWeights.length > 0 && (
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-cocoa-900">
                  Choose Size / Portions:
                </span>
                {selectedWeight && (
                  <span className="text-xs text-cocoa-700/80">
                    Selected: <strong className="text-cocoa-950">{selectedWeight}</strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {availableWeights.map((w, idx) => {
                  const v = product.variants?.find((item) => item.weight === w);
                  const isSelected = selectedWeight === w;
                  const vPrice =
                    v?.price !== null && v?.price !== undefined
                      ? `₹${v.price}`
                      : v?.priceLabel || "";
                  const isUnavailable = v?.available === false;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedWeight(w)}
                      className={`text-xs font-medium px-4 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2 ${
                        isSelected
                          ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                          : isUnavailable
                          ? "bg-cream-100 text-cocoa-400 border-cocoa-900/10 line-through opacity-70"
                          : "bg-cream-50 text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
                      }`}
                    >
                      <span className="font-semibold">{w}</span>
                      {vPrice && (
                        <span
                          className={`text-[11px] ${
                            isSelected ? "text-cream-200" : "text-cocoa-700 font-medium"
                          }`}
                        >
                          ({vPrice})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Option 2: Eggless Option Selector (if supported) */}
          {product.egglessAvailable && (
            <div className="pt-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-cocoa-900 block mb-2">
                Dietary Recipe:
              </span>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                <button
                  type="button"
                  onClick={() => setIsEggless(false)}
                  className={`text-xs font-medium py-2.5 px-3 rounded-xl border transition-all cursor-pointer text-center ${
                    !isEggless
                      ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                      : "bg-cream-50 text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
                  }`}
                >
                  Standard Couverture
                </button>
                <button
                  type="button"
                  onClick={() => setIsEggless(true)}
                  className={`text-xs font-medium py-2.5 px-3 rounded-xl border transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                    isEggless
                      ? "bg-sage-600 text-cream-50 border-sage-600 font-semibold shadow-soft"
                      : "bg-cream-50 text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
                  }`}
                >
                  <Leaf className="w-3.5 h-3.5" />
                  <span>100% Eggless</span>
                </button>
              </div>
            </div>
          )}

          {/* Interactive Option 3: Quantity Stepper */}
          <div className="pt-2">
            <span className="text-xs uppercase tracking-wider font-semibold text-cocoa-900 block mb-2">
              Quantity:
            </span>
            <div className="inline-flex items-center border border-cocoa-900/20 bg-cream-50 rounded-full p-1 shadow-xs">
              <button
                type="button"
                onClick={decrementQty}
                disabled={quantity <= 1}
                className="w-8 h-8 rounded-full flex items-center justify-center text-cocoa-900 hover:bg-cream-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={handleQtyChange}
                className="w-12 text-center text-sm font-semibold text-cocoa-950 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                aria-label="Selected quantity"
              >
              </input>

              <button
                type="button"
                onClick={incrementQty}
                className="w-8 h-8 rounded-full flex items-center justify-center text-cocoa-900 hover:bg-cream-200 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="pt-4 space-y-3">
            <WhatsAppButton
              productOrder={productOrder}
              sourcePage="product_detail"
              size="lg"
              className="w-full justify-center text-base py-3.5 shadow-elevated"
            >
              Enquire on WhatsApp &rarr;
            </WhatsAppButton>
            <p className="text-xs text-cocoa-700/70 text-center sm:text-left">
              Sends product, chosen weight, eggless preference, and quantity directly to Happiee-Cakez.
            </p>
          </div>

          {/* Customization Callout (if customizable = true) */}
          {product.customizable && (
            <div className="mt-6 p-5 bg-parchment-light rounded-xl border border-cocoa-900/15 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-serif text-base font-semibold text-cocoa-950">
                  Want to make it special?
                </span>
                <RibbonBow className="w-7 h-3.5 text-cocoa-900" />
              </div>
              <p className="text-xs text-cocoa-800/80 leading-relaxed">
                Create a brownie with your preferred size, flavour, letters, numbers or details for your celebration.
              </p>
              <div className="pt-1">
                <Link
                  href="/customize"
                  className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 group underline underline-offset-4"
                >
                  <span>Customize Your Brownie</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Mobile Sticky Action Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-parchment-light/95 backdrop-blur-md p-3 border-t border-cocoa-900/15 shadow-boutique flex items-center justify-between gap-3">
        <div className="truncate">
          <p className="font-serif text-sm font-semibold text-cocoa-950 truncate">
            {product.name}
          </p>
          <p className="text-[10px] text-cocoa-700">
            {selectedWeight || "Fresh Batch"} • Qty: {quantity}
          </p>
        </div>

        <WhatsAppButton
          productOrder={productOrder}
          sourcePage="product_mobile_sticky"
          size="sm"
          variant="primary"
          className="shrink-0"
        >
          Enquire
        </WhatsAppButton>
      </div>
    </>
  );
};
