import React from "react";
import { Metadata } from "next";
import {
  getAdminCustomizationStyles,
  getAdminCustomizationFlavours,
  getAdminCustomizationToppings,
  getOccasions,
} from "@/lib/data/customizationStore";
import CustomizationCmsClient from "@/components/admin/CustomizationCmsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customization CMS | Happiee-Cakez Admin",
  description: "Manage visual brownie styles, artisanal flavours, gourmet toppings, and pairings.",
};

export default async function AdminCustomizationPage() {
  const [styles, flavours, toppings, occasions] = await Promise.all([
    getAdminCustomizationStyles(),
    getAdminCustomizationFlavours(),
    getAdminCustomizationToppings(),
    getOccasions(),
  ]);

  return (
    <div className="space-y-6">
      <CustomizationCmsClient
        initialStyles={styles}
        initialFlavours={flavours}
        initialToppings={toppings}
        initialOccasions={occasions}
      />
    </div>
  );
}

