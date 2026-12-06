import React from "react";
import { BUSINESS_CONFIG } from "@/config/business";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";

export const PrivacyPolicyPage: React.FC = () => {
  const { data } = useAppData();
  const settings = data?.settings;
  const brand = settings?.brandName || BUSINESS_CONFIG.name;
  const email = settings?.email || BUSINESS_CONFIG.email;

  return (
    <div className="bg-[#FBF9F5] min-h-screen py-12 sm:py-16">
      <SeoHead
        title={`Privacy Policy | ${brand}`}
        description={`Privacy policy for ${brand} — how we handle enquiry details and WhatsApp communication.`}
        path="/privacy-policy"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-[#2B1712]">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Privacy Policy</h1>
        <p className="text-sm text-[#49352D]/85 leading-relaxed">
          {brand} respects your privacy. Information you voluntarily provide when submitting a custom brownie enquiry, contact form, or WhatsApp message (such as your name, phone number, and order preferences) is used solely to respond to your enquiry and coordinate fresh small-batch baking orders.
        </p>
        <p className="text-sm text-[#49352D]/85 leading-relaxed">
          We do not sell or rent customer contact details to third parties. For privacy or data removal requests, please contact us at{" "}
          <a href={`mailto:${email}`} className="underline text-[#4A2419]">
            {email}
          </a>
          .
        </p>
      </div>
    </div>
  );
};
