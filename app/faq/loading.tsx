import React from "react";
import { LoadingShell } from "@/components/ui/Skeletons";

export default function FaqLoading() {
  return (
    <LoadingShell
      label="Loading frequently asked questions..."
      className="bg-[#FFF8F1] py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-4xl mx-auto space-y-10 animate-pulse motion-reduce:animate-none">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="h-5 w-32 bg-[#EBDBC9] rounded-full mx-auto" />
          <div className="h-3 w-44 bg-[#EBDBC9] rounded-full mx-auto" />
          <div className="h-11 w-40 bg-[#DECCB7] rounded-lg mx-auto" />
          <div className="h-4 w-3/4 bg-[#EFE5D8] rounded mx-auto" />
        </div>

        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-[#FFFDF9] rounded-2xl p-5 border border-[#F6DDC8] shadow-soft flex items-center justify-between gap-4"
            >
              <div className="h-5 w-2/3 bg-[#DECCB7] rounded" />
              <div className="w-6 h-6 rounded-full bg-[#EFE5D8] shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </LoadingShell>
  );
}
