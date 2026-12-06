"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { normalizeProductImageUrl, isOptimizableRemotePattern } from "@/lib/utils/imageUtils";

interface BoutiqueImageProps {
  src?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  containerClassName?: string;
  aspectRatio?: string;
  priority?: boolean;
  sizes?: string;
  fallbackText?: string;
}

export function BoutiqueImage({
  src,
  alt,
  fill = false,
  width,
  height,
  className,
  containerClassName,
  aspectRatio,
  priority = false,
  sizes,
  fallbackText,
}: BoutiqueImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(!priority);

  const cleanSrc = normalizeProductImageUrl(src);
  const showErrorFallback = hasError || !cleanSrc;
  const isOptimizable = isOptimizableRemotePattern(cleanSrc);

  if (showErrorFallback) {
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center p-6 bg-cream-100 border border-cocoa-900/15 text-cocoa-900 text-center select-none overflow-hidden",
          aspectRatio ? aspectRatio : "aspect-square",
          containerClassName,
          className
        )}
        style={!fill && width && height ? { width, height } : undefined}
      >
        <RibbonBow className="w-10 h-5 text-cocoa-800/40 mb-2" />
        <span className="font-serif text-xs sm:text-sm font-medium text-cocoa-950 line-clamp-2 px-2">
          {alt || fallbackText || "Happiee-Cakez Brownie"}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-cocoa-700/60 mt-1">
          Artisanal Bake
        </span>
      </div>
    );
  }

  if (fill) {
    return (
      <div
        className={cn(
          "relative overflow-hidden",
          aspectRatio,
          containerClassName
        )}
      >
        {isOptimizable ? (
          <Image
            src={cleanSrc}
            alt={alt || "Happiee-Cakez"}
            fill
            priority={priority}
            sizes={sizes || "(max-width: 768px) 100vw, 50vw"}
            className={cn(
              "object-cover transition-opacity duration-300",
              isLoading ? "opacity-0" : "opacity-100",
              className
            )}
            onLoad={() => setIsLoading(false)}
            onError={() => setHasError(true)}
          />
        ) : (
          <img
            src={cleanSrc}
            alt={alt || "Happiee-Cakez"}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className={cn(
              "w-full h-full object-cover transition-opacity duration-300",
              isLoading ? "opacity-0" : "opacity-100",
              className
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
            <span className="font-serif italic text-xs text-cocoa-700/40">
              Happiee-Cakez
            </span>
          </div>
        )}
      </div>
    );
  }

  return isOptimizable ? (
    <Image
      src={cleanSrc}
      alt={alt || "Happiee-Cakez"}
      width={width || 600}
      height={height || 600}
      priority={priority}
      sizes={sizes}
      className={cn(
        "object-cover transition-opacity duration-300",
        isLoading ? "opacity-0" : "opacity-100",
        className
      )}
      onLoad={() => setIsLoading(false)}
      onError={() => setHasError(true)}
    />
  ) : (
    <img
      src={cleanSrc}
      alt={alt || "Happiee-Cakez"}
      width={width || 600}
      height={height || 600}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn(
        "object-cover transition-opacity duration-300",
        isLoading ? "opacity-0" : "opacity-100",
        className
      )}
      onLoad={() => setIsLoading(false)}
      onError={() => setHasError(true)}
    />
  );
}

export default BoutiqueImage;
