import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || BUSINESS_CONFIG.name;

  return generatePageMetadata(
    {
      title: `Terms & Conditions | ${brand}`,
      description: `Terms of website use and WhatsApp enquiry workflow for ${brand}.`,
      path: "/terms",
    },
    settings
  );
}

export default async function TermsPage() {
  const settings = await getSiteSettings();
  const brand = settings.brandName || BUSINESS_CONFIG.name;
  const email = settings.email || BUSINESS_CONFIG.email;
  const phoneDisplay = settings.phoneDisplay || BUSINESS_CONFIG.phoneDisplay;
  const location = settings.address || BUSINESS_CONFIG.location;

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Terms & Conditions", url: "/terms" },
    ],
    settings.canonicalBaseUrl
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden py-12 sm:py-16 lg:py-20"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 12% 14%, rgba(246, 221, 200, 0.65) 0%, transparent 45%), radial-gradient(ellipse at 88% 86%, rgba(246, 221, 200, 0.6) 0%, transparent 48%), linear-gradient(180deg, #FFF8F1 0%, #FFFDF9 100%)",
      }}
    >
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        <header className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="font-script text-[28px] sm:text-[34px] text-[#B95C44] leading-none">
            Clear &amp; Simple
          </p>
          <p className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#4B2419]/80">
            Legal &amp; Information
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-[#321B15] font-semibold tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="font-sans text-sm text-[#321B15]/75">
            Guidelines for using the {brand} website and enquiry service.
          </p>
        </header>

        <article className="bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8] shadow-soft p-6 sm:p-10 space-y-7 font-sans text-sm sm:text-base text-[#321B15]/90 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              1. Introduction
            </h2>
            <p>
              Welcome to {brand}. By accessing or using our website, you agree to these Terms &amp; Conditions. Please review them carefully before submitting an enquiry.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              2. Website Usage
            </h2>
            <p>
              You may browse our brownie catalogue, view offers, and submit genuine enquiries for personal, gifting, or event orders. You agree not to misuse enquiry forms, submit automated spam, or attempt unauthorized access to restricted administrative areas.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              3. Product Information
            </h2>
            <p>
              Product descriptions, images, and weight options are presented for guidance. Because our brownies are handcrafted in small batches, minor natural variations in appearance may occur. If you have specific dietary or allergen questions, please confirm directly with our team before ordering.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              4. Product Availability
            </h2>
            <p>
              All brownies are baked fresh to order in small batches. Availability depends on kitchen capacity, ingredient availability, and advance notice requirements (typically 24–48 hours for custom orders).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              5. Pricing &amp; Offers
            </h2>
            <p>
              Displayed prices, &ldquo;Price on enquiry&rdquo; items, and promotional offers are subject to availability and the active dates shown on each offer. Final pricing for custom, bulk, or event requests is confirmed directly by our team.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              6. Enquiry &amp; Order Confirmation
            </h2>
            <p>
              Submitting an enquiry through our website or opening WhatsApp does <strong>not</strong> automatically confirm an order. This website does not process online checkout payments. All orders, payment arrangements, pickup/delivery options, and timelines are manually reviewed and confirmed by our team via WhatsApp.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              7. Customer Responsibilities
            </h2>
            <p>
              Customers are responsible for providing accurate contact details and clear custom requirements (such as eggless preferences, quantities, and preferred dates) when submitting an enquiry.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              8. Intellectual Property
            </h2>
            <p>
              All brand logos, copy, customizer assets, and website design elements belong to {brand} and may not be reproduced or redistributed for commercial use without permission.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              9. Limitation of Liability
            </h2>
            <p>
              We strive to keep website information accurate and available, but we do not guarantee uninterrupted access or error-free operation. To the extent permitted by applicable law, {brand} is not liable for indirect losses arising from website downtime or unconfirmed enquiries.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold">
              10. Contact Information
            </h2>
            <p>
              For questions about these Terms or your enquiry, please contact:
            </p>
            <ul className="list-none space-y-1 text-[#321B15]/90 pt-1">
              <li><strong>Phone / WhatsApp:</strong> {phoneDisplay}</li>
              <li><strong>Email:</strong> {email}</li>
              <li><strong>Location:</strong> {location}</li>
            </ul>
          </section>

          <div className="pt-4 border-t border-[#F6DDC8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#321B15]/70">
            <span>Drafted for business-owner review; payment, delivery, and cancellation specifics are confirmed directly on WhatsApp.</span>
            <Link href="/privacy-policy" className="font-semibold text-[#4B2419] hover:underline">
              Privacy Policy &rarr;
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
