import React from "react";
import { LoadingShell } from "@/components/ui/Skeletons";

export default function CustomizeLoading() {
  return (
    <LoadingShell
      label="Loading custom brownie builder..."
      className="bg-[#FBF9F5] py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-8 animate-pulse motion-reduce:animate-none">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="h-4 bg-[#EBDBC9] w-36 mx-auto rounded-full" />
          <div className="h-10 bg-[#DECCB7] w-2/3 mx-auto rounded-lg" />
          <div className="h-4 bg-[#EBDBC9] w-1/2 mx-auto rounded" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24 bg-white rounded-3xl p-6 border border-[#F2E8DC] shadow-sm flex flex-col items-center justify-center space-y-4 min-h-[420px]">
            <div className="w-64 h-64 bg-[#EFE5D8] rounded-2xl" />
            <div className="h-5 w-40 bg-[#DECCB7] rounded" />
          </div>
          <div className="lg:col-span-6 space-y-6 bg-white rounded-3xl p-6 border border-[#F2E8DC] shadow-sm">
            <div className="h-6 w-36 bg-[#DECCB7] rounded" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="h-20 bg-[#EFE5D8] rounded-2xl" />
              <div className="h-20 bg-[#EFE5D8] rounded-2xl" />
              <div className="h-20 bg-[#EFE5D8] rounded-2xl" />
              <div className="h-20 bg-[#EFE5D8] rounded-2xl" />
              <div className="h-20 bg-[#EFE5D8] rounded-2xl" />
              <div className="h-20 bg-[#EFE5D8] rounded-2xl" />
            </div>
            <div className="h-6 w-32 bg-[#DECCB7] rounded pt-4" />
            <div className="flex flex-wrap gap-2">
              <div className="h-10 w-28 bg-[#EFE5D8] rounded-full" />
              <div className="h-10 w-28 bg-[#EFE5D8] rounded-full" />
              <div className="h-10 w-28 bg-[#EFE5D8] rounded-full" />
            </div>
            <div className="h-14 w-full bg-[#25D366]/30 rounded-2xl pt-6" />
          </div>
        </div>
      </div>
    </LoadingShell>
  );
}
