"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { normalizeProductImageUrl, isOptimizableRemotePattern } from "@/lib/utils/imageUtils";

interface ProductImageProps {
  src?: string;
  alt?: string;
  className?: string;
  aspectRatio?: "square" | "portrait" | "wide";
  priority?: boolean;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className,
  aspectRatio = "square",
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(!priority);

  const safeSrc = normalizeProductImageUrl(src);
  const isOptimizable = isOptimizableRemotePattern(safeSrc);

  const ratioClass = {
    square: "aspect-square",
    portrait: "aspect-[4/5]",
    wide: "aspect-[16/10]",
  }[aspectRatio];

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-cream-200/50 rounded-boutique select-none",
        ratioClass,
        className
      )}
    >
      {!hasError && safeSrc ? (
        <>
          {isOptimizable ? (
            <Image
              src={safeSrc}
              alt={alt || "Happiee-Cakez Brownie"}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={cn(
                "object-cover transition-transform duration-500 ease-out hover:scale-105",
                isLoading ? "opacity-0 scale-100" : "opacity-100"
              )}
              onLoad={() => setIsLoading(false)}
              onError={() => setHasError(true)}
            />
          ) : (
            <img
              src={safeSrc}
              alt={alt || "Happiee-Cakez Brownie"}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className={cn(
                "w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105",
                isLoading ? "opacity-0 scale-100" : "opacity-100"
              )}
              onLoad={() => setIsLoading(false)}
              onError={() => setHasError(true)}
            />
          )}

          {isLoading && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cream-200 animate-pulse motion-reduce:animate-none flex items-center justify-center"
            >
              <span className="text-cocoa-700/40 text-xs font-serif italic">Happiee-Cakez</span>
            </div>
          )}
        </>
      ) : (
        // Clean artisanal placeholder for Supabase Storage readiness
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-cream-100 to-cream-200 text-cocoa-900 border border-cocoa-900/10">
          <svg
            className="w-10 h-10 text-cocoa-700/40 mb-2 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M12 2C7.5 2 3.8 5.7 3.8 10.2C3.8 15.6 7.8 20.3 12 22C16.2 20.3 20.2 15.6 20.2 10.2C20.2 5.7 16.5 2 12 2Z" />
          </svg>
          <span className="font-serif text-sm font-medium text-cocoa-900 text-center">{alt}</span>
          <span className="text-[11px] uppercase tracking-wider text-cocoa-700/60 mt-1">Handcrafted Brownie</span>
        </div>
      )}
    </div>
  );
};
