"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Offer } from "@/types/offer";
import { Sparkles, ArrowRight, X } from "lucide-react";

interface OfferBannerProps {
  offer: Offer;
  dismissible?: boolean;
}

export default function OfferBanner({ offer, dismissible = true }: OfferBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const discountLabel =
    offer.discountType === "percentage" && offer.discountValue
      ? `${offer.discountValue}% OFF`
      : offer.discountType === "fixed" && offer.discountValue
      ? `₹${offer.discountValue} OFF`
      : offer.offerType === "combo"
      ? "Combo Offer"
      : "Special Offer";

  return (
    <div className="bg-blush-100/90 border-b border-blush-200/80 text-cocoa-950 px-4 py-2.5 transition-all relative">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 bg-cream-50 text-cocoa-950 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border border-cocoa-900/10 shadow-2xs">
            <Sparkles className="w-3 h-3 text-blush-700" />
            <span>{discountLabel}</span>
          </span>

          <span className="font-serif font-medium text-cocoa-950">
            {offer.title}:
          </span>

          <span className="text-cocoa-800/85 line-clamp-1 hidden sm:inline">
            {offer.shortDescription || offer.description}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/offers/${offer.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-cocoa-900 hover:text-cocoa-700 underline underline-offset-2 transition-colors"
          >
            <span>Learn More</span>
            <ArrowRight className="w-3 h-3" />
          </Link>

          {dismissible && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-1 rounded-md text-cocoa-700 hover:text-cocoa-950 hover:bg-blush-200/50 transition-colors"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
