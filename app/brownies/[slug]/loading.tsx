import React from "react";
import { LoadingShell, ProductDetailSkeleton } from "@/components/ui/Skeletons";

export default function BrownieDetailLoading() {
  return (
    <LoadingShell
      label="Loading brownie details..."
      className="bg-parchment-light"
    >
      <ProductDetailSkeleton />
    </LoadingShell>
  );
}
