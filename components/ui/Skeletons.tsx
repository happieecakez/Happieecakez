import React from "react";
import { cn } from "@/lib/utils";

interface LoadingShellProps {
  label: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Accessible loading wrapper for route-level `loading.tsx` boundaries.
 * Announces a single polite status for screen readers while hiding decorative
 * skeleton placeholders from assistive technology and respecting reduced motion.
 */
export function LoadingShell({ label, className, children }: LoadingShellProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cn("min-h-screen", className)}
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-cocoa-900/10 shadow-soft overflow-hidden flex flex-col justify-between">
      <div>
        <div className="w-full aspect-square bg-[#EFE5D8] animate-pulse motion-reduce:animate-none" />
        <div className="p-4 sm:p-5 space-y-2">
          <div className="h-6 w-4/5 bg-[#DECCB7] rounded animate-pulse motion-reduce:animate-none" />
          <div className="space-y-1.5 min-h-[2.25rem]">
            <div className="h-3 w-full bg-[#EFE5D8] rounded animate-pulse motion-reduce:animate-none" />
            <div className="h-3 w-2/3 bg-[#EFE5D8] rounded animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 pt-1 flex items-center justify-between gap-2">
        <div className="h-6 w-16 bg-[#DECCB7] rounded animate-pulse motion-reduce:animate-none" />
        <div className="w-8 h-8 rounded-full bg-[#EFE5D8] animate-pulse motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="py-10 md:py-16 bg-parchment-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 animate-pulse motion-reduce:animate-none">
        {/* Breadcrumb placeholder */}
        <div className="h-4 w-56 bg-[#EBDBC9] rounded" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-cream-50 p-3 sm:p-4 rounded-2xl border-2 border-cocoa-900/10 shadow-soft">
              <div className="w-full aspect-square bg-[#EFE5D8] rounded-xl" />
            </div>
            <div className="flex gap-3">
              <div className="w-18 h-18 sm:w-20 sm:h-20 bg-[#EFE5D8] rounded-lg shrink-0" />
              <div className="w-18 h-18 sm:w-20 sm:h-20 bg-[#EFE5D8] rounded-lg shrink-0" />
              <div className="w-18 h-18 sm:w-20 sm:h-20 bg-[#EFE5D8] rounded-lg shrink-0" />
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="h-5 w-28 bg-[#EBDBC9] rounded-full" />
              <div className="h-10 w-3/4 bg-[#DECCB7] rounded-lg" />
              <div className="h-8 w-32 bg-[#DECCB7] rounded-md" />
            </div>

            <div className="space-y-2 pt-4 border-t border-[#F2E8DC]">
              <div className="h-4 w-full bg-[#EFE5D8] rounded" />
              <div className="h-4 w-5/6 bg-[#EFE5D8] rounded" />
              <div className="h-4 w-2/3 bg-[#EFE5D8] rounded" />
            </div>

            <div className="space-y-3 pt-4">
              <div className="h-4 w-28 bg-[#DECCB7] rounded" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="h-12 bg-[#EFE5D8] rounded-xl" />
                <div className="h-12 bg-[#EFE5D8] rounded-xl" />
                <div className="h-12 bg-[#EFE5D8] rounded-xl" />
              </div>
            </div>

            <div className="pt-4">
              <div className="h-14 w-full bg-[#25D366]/25 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OfferCardSkeleton() {
  return (
    <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#F6DDC8]/90 shadow-soft space-y-4 animate-pulse motion-reduce:animate-none">
      <div className="w-full aspect-[16/10] bg-[#EFE5D8] rounded-2xl" />
      <div className="h-6 w-28 bg-[#EBDBC9] rounded-full" />
      <div className="h-7 w-3/4 bg-[#DECCB7] rounded" />
      <div className="space-y-1.5">
        <div className="h-3.5 w-full bg-[#EFE5D8] rounded" />
        <div className="h-3.5 w-4/5 bg-[#EFE5D8] rounded" />
      </div>
      <div className="h-11 w-full bg-[#3A190F]/15 rounded-full pt-2" />
    </div>
  );
}
