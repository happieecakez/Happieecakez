import React from "react";
import { BUSINESS_CONFIG } from "@/config/business";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";

export const TermsPage: React.FC = () => {
  const { data } = useAppData();
  const settings = data?.settings;
  const brand = settings?.brandName || BUSINESS_CONFIG.name;

  return (
    <div className="bg-[#FBF9F5] min-h-screen py-12 sm:py-16">
      <SeoHead
        title={`Terms & Conditions | ${brand}`}
        description={`Terms and conditions for ordering handcrafted brownies from ${brand}.`}
        path="/terms"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-[#2B1712]">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Terms &amp; Conditions</h1>
        <p className="text-sm text-[#49352D]/85 leading-relaxed">
          All {brand} brownies are baked fresh to order in small batches. Custom letter, number, and celebration slab orders require advance notice and confirmation via WhatsApp.
        </p>
        <p className="text-sm text-[#49352D]/85 leading-relaxed">
          Final pricing, delivery/pickup timing, and ingredient/allergen accommodations are confirmed directly with our team prior to baking.
        </p>
      </div>
    </div>
  );
};
