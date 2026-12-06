import React from "react";
import { LoadingShell, ProductGridSkeleton } from "@/components/ui/Skeletons";

export default function OfferDetailLoading() {
  return (
    <LoadingShell
      label="Loading offer details..."
      className="bg-cream-50 py-10 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-12 animate-pulse motion-reduce:animate-none">
        <div className="h-4 w-48 bg-[#EBDBC9] rounded" />

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cocoa-900/10 shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 aspect-[16/10] bg-[#EFE5D8] rounded-2xl" />
          <div className="lg:col-span-7 space-y-4">
            <div className="h-6 w-28 bg-[#EBDBC9] rounded-full" />
            <div className="h-9 w-3/4 bg-[#DECCB7] rounded-lg" />
            <div className="h-4 w-full bg-[#EFE5D8] rounded" />
            <div className="h-4 w-4/5 bg-[#EFE5D8] rounded" />
            <div className="h-12 w-56 bg-[#25D366]/25 rounded-full pt-2" />
          </div>
        </div>

        <ProductGridSkeleton count={4} />
      </div>
    </LoadingShell>
  );
}
