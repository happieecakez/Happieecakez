"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Sparkles } from "lucide-react";
import { activeOffer } from "@/data/offers";

export const OfferBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const pathname = usePathname();

  if (pathname?.startsWith("/admin") || !activeOffer.isActive || !isVisible) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Fresh batch announcement"
      className="bg-cocoa-900 text-cream-50 text-xs px-4 py-2 border-b border-cocoa-800 transition-all duration-300 relative z-50"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 mx-auto sm:mx-0">
          <span className="inline-flex items-center gap-1 bg-blush-300 text-cocoa-950 font-semibold px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider">
            <Sparkles className="w-2.5 h-2.5" />
            {activeOffer.badgeText}
          </span>
          <span className="font-medium">{activeOffer.title}:</span>
          <span className="hidden md:inline text-cream-200/80">
            {activeOffer.description}
          </span>
          {activeOffer.ctaLink && (
            <Link
              href={activeOffer.ctaLink}
              className="underline underline-offset-2 hover:text-blush-200 transition-colors ml-1 font-medium"
            >
              {activeOffer.ctaText || "Learn more"} &rarr;
            </Link>
          )}
        </div>

        <button
          onClick={() => setIsVisible(false)}
          className="text-cream-300/70 hover:text-cream-50 p-1 rounded transition-colors"
          aria-label="Dismiss announcement"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
