import React from "react";

export default function BrowniesLoading() {
  return (
    <div className="min-h-screen bg-[#FBF9F5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="h-4 bg-[#EBDBC9] w-32 mx-auto rounded-full"></div>
          <div className="h-10 bg-[#DECCB7] w-3/4 mx-auto rounded-lg"></div>
          <div className="h-4 bg-[#EBDBC9] w-1/2 mx-auto rounded"></div>
        </div>

        {/* Filter Pills Skeleton */}
        <div className="flex justify-center gap-2 overflow-x-auto py-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-24 bg-[#EBDBC9] rounded-full shrink-0"></div>
          ))}
        </div>

        {/* Brownie Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-4 border border-[#F2E8DC] shadow-sm flex flex-col space-y-4"
            >
              <div className="w-full aspect-square bg-[#EFE5D8] rounded-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F7F2EB] to-transparent"></div>
              </div>
              <div className="space-y-2 flex-1">
                <div className="h-3 w-16 bg-[#E8DACB] rounded"></div>
                <div className="h-5 w-4/5 bg-[#DECCB7] rounded"></div>
                <div className="h-3 w-full bg-[#EFE5D8] rounded"></div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#F7F2EB]">
                <div className="h-6 w-16 bg-[#DECCB7] rounded"></div>
                <div className="h-9 w-28 bg-[#542D1C]/20 rounded-xl"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
