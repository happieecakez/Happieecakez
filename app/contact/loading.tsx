import React from "react";
import { LoadingShell } from "@/components/ui/Skeletons";

export default function ContactLoading() {
  return (
    <LoadingShell
      label="Loading contact details..."
      className="bg-[#FBF9F5] py-12 md:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-10 animate-pulse motion-reduce:animate-none">
        <div className="h-4 w-32 bg-[#EBDBC9] rounded" />

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="h-5 w-36 bg-[#EBDBC9] rounded-full mx-auto" />
          <div className="h-10 w-3/4 bg-[#DECCB7] rounded-lg mx-auto" />
          <div className="h-4 w-2/3 bg-[#EFE5D8] rounded mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5 bg-cream-50 rounded-2xl p-6 sm:p-8 border border-cocoa-900/10 shadow-soft space-y-5">
            <div className="h-7 w-40 bg-[#DECCB7] rounded" />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#EFE5D8] shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3 w-24 bg-[#EBDBC9] rounded" />
                  <div className="h-4 w-40 bg-[#DECCB7] rounded" />
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-cocoa-900/10 shadow-soft space-y-5">
            <div className="h-7 w-48 bg-[#DECCB7] rounded" />
            <div className="h-12 w-full bg-[#EFE5D8] rounded-xl" />
            <div className="h-28 w-full bg-[#EFE5D8] rounded-xl" />
            <div className="h-12 w-full bg-[#25D366]/25 rounded-full" />
          </div>
        </div>
      </div>
    </LoadingShell>
  );
}
