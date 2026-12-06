import React from "react";
import { LoadingShell, ProductGridSkeleton } from "@/components/ui/Skeletons";

export default function BrowniesLoading() {
  return (
    <LoadingShell
      label="Loading brownie catalogue..."
      className="bg-[#FBF9F5] py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Skeleton */}
        <div className="text-center space-y-3 max-w-2xl mx-auto animate-pulse motion-reduce:animate-none">
          <div className="h-4 bg-[#EBDBC9] w-32 mx-auto rounded-full" />
          <div className="h-10 bg-[#DECCB7] w-3/4 mx-auto rounded-lg" />
          <div className="h-4 bg-[#EBDBC9] w-1/2 mx-auto rounded" />
        </div>

        {/* Filter Pills Skeleton */}
        <div className="flex justify-center gap-2 overflow-x-auto py-2 animate-pulse motion-reduce:animate-none">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-24 bg-[#EBDBC9] rounded-full shrink-0" />
          ))}
        </div>

        {/* Brownie Grid Skeleton matching BrowniesCatalogueClient */}
        <ProductGridSkeleton count={8} />
      </div>
    </LoadingShell>
  );
}
