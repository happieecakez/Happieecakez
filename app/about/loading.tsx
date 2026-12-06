import React from "react";
import { LoadingShell } from "@/components/ui/Skeletons";

export default function AboutLoading() {
  return (
    <LoadingShell
      label="Loading our story..."
      className="bg-[#FFF8F1] py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-12 animate-pulse motion-reduce:animate-none">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="h-5 w-36 bg-[#EBDBC9] rounded-full mx-auto" />
          <div className="h-10 w-3/4 bg-[#DECCB7] rounded-lg mx-auto" />
          <div className="h-4 w-2/3 bg-[#EFE5D8] rounded mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#FFFDF9] rounded-3xl p-6 sm:p-10 border border-[#F6DDC8]/80 shadow-soft">
          <div className="lg:col-span-5 aspect-square bg-[#EFE5D8] rounded-2xl" />
          <div className="lg:col-span-7 space-y-4">
            <div className="h-7 w-2/3 bg-[#DECCB7] rounded" />
            <div className="h-4 w-full bg-[#EFE5D8] rounded" />
            <div className="h-4 w-11/12 bg-[#EFE5D8] rounded" />
            <div className="h-4 w-4/5 bg-[#EFE5D8] rounded" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#F6DDC8]/80 shadow-soft space-y-3"
            >
              <div className="w-11 h-11 rounded-full bg-[#EBDBC9]" />
              <div className="h-6 w-2/3 bg-[#DECCB7] rounded" />
              <div className="h-4 w-full bg-[#EFE5D8] rounded" />
              <div className="h-4 w-4/5 bg-[#EFE5D8] rounded" />
            </div>
          ))}
        </div>
      </div>
    </LoadingShell>
  );
}
