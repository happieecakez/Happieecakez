import React from "react";
import { LoadingShell, OfferCardSkeleton } from "@/components/ui/Skeletons";

export default function OffersLoading() {
  return (
    <LoadingShell
      label="Loading current offers and combos..."
      className="bg-[#FFF8F1] py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-10 lg:space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto animate-pulse motion-reduce:animate-none">
          <div className="h-5 bg-[#EBDBC9] w-36 mx-auto rounded-full" />
          <div className="h-3 bg-[#EBDBC9] w-28 mx-auto rounded-full" />
          <div className="h-11 bg-[#DECCB7] w-64 mx-auto rounded-lg" />
          <div className="h-4 bg-[#EBDBC9] w-72 mx-auto rounded" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <OfferCardSkeleton />
          <OfferCardSkeleton />
          <OfferCardSkeleton />
        </div>
      </div>
    </LoadingShell>
  );
}
