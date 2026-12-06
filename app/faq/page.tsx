import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqAccordionClient, FaqCategory } from "@/components/faq/FaqAccordionClient";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || BUSINESS_CONFIG.name;

  return generatePageMetadata(
    {
      title: `FAQs | ${brand}`,
      description: `Frequently asked questions about ${brand} handmade brownies, custom enquiries, offers, and contacting our bakery.`,
      path: "/faq",
    },
    settings
  );
}

export default async function FaqPage() {
  const settings = await getSiteSettings();
  const phoneDisplay = settings.phoneDisplay || BUSINESS_CONFIG.phoneDisplay;
  const email = settings.email || BUSINESS_CONFIG.email;
  const hours = settings.operatingHours || BUSINESS_CONFIG.kitchenHours;

  const faqCategories: FaqCategory[] = [
    {
      category: "Products",
      items: [
        {
          id: "products-types",
          question: "What types of brownies are available?",
          answer:
            "Our catalogue includes Signature Creations, Classic Favourites, Premium Nut & Luxe brownies, and Celebration Slabs — including eggless options on request.",
        },
        {
          id: "products-fresh",
          question: "Are brownies freshly prepared?",
          answer:
            "Yes. All Happiee-Cakez brownies are baked fresh to order in small batches rather than mass-stored.",
        },
        {
          id: "products-ingredients",
          question: "Can I enquire about ingredients?",
          answer:
            "Our brownies are crafted with pure couverture chocolate, quality butter, and hand-selected toppings such as roasted nuts, Lotus Biscoff, and salted caramel. For specific allergen or ingredient questions, please message us on WhatsApp before ordering.",
        },
      ],
    },
    {
      category: "Custom Orders",
      items: [
        {
          id: "custom-request",
          question: "Can I request a custom brownie?",
          answer:
            "Yes! We welcome custom brownie ideas for birthdays, gifting, events, and corporate boxes. Custom orders typically require 24–48 hours advance notice.",
        },
        {
          id: "custom-submit",
          question: "How do I submit a custom enquiry?",
          answer:
            "Visit our Customize page, enter your name, phone number, and your custom brownie requirements, and click 'Enquire on WhatsApp' to send your idea directly to our team.",
        },
        {
          id: "custom-contact",
          question: "How do I contact the bakery?",
          answer: `You can reach us directly on WhatsApp or by phone at ${phoneDisplay}, or email ${email} (${hours}).`,
        },
      ],
    },
    {
      category: "Offers",
      items: [
        {
          id: "offers-where",
          question: "Where can I find current offers?",
          answer:
            "All active seasonal deals and combo promotions are listed on our Offers & Combos page (/offers) and highlighted in our top announcement bar when active.",
        },
        {
          id: "offers-bulk",
          question: "How can I enquire about bulk orders?",
          answer:
            "For party boxes, corporate gifting, or bulk event orders, use the 'Enquire for Bulk / Events' button on our Brownies or Contact pages to message us directly on WhatsApp.",
        },
      ],
    },
    {
      category: "General",
      items: [
        {
          id: "general-contact",
          question: "How do I contact Happiee-Cakez?",
          answer: `Tap any 'Enquire on WhatsApp' button on our website, call ${phoneDisplay}, or visit our Contact page for direct phone, WhatsApp, and Instagram links.`,
        },
        {
          id: "general-catalogue",
          question: "Where can I find the product catalogue?",
          answer:
            "You can browse our complete brownie range, filter by category, and search flavours on the Brownies page (/brownies).",
        },
      ],
    },
  ];

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "FAQs", url: "/faq" },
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
            Helpful Answers
          </p>
          <p className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#4B2419]/80">
            Frequently Asked Questions
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-[#321B15] font-semibold tracking-tight">
            FAQs
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#321B15]/80 leading-relaxed">
            Everything you need to know about our brownies, custom enquiries, and ordering on WhatsApp.
          </p>
        </header>

        <FaqAccordionClient categories={faqCategories} />

        <div className="bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8] shadow-soft p-6 sm:p-8 text-center space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl text-[#321B15] font-medium">
            Still have a question?
          </h2>
          <p className="font-sans text-sm text-[#321B15]/80 max-w-md mx-auto">
            Our team is happy to help with custom requests, ingredients, or bulk event enquiries.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <WhatsAppButton size="md" variant="primary" sourcePage="faq_page">
              Enquire on WhatsApp
            </WhatsAppButton>
            <Link
              href="/brownies"
              className="inline-flex items-center px-6 py-2.5 rounded-full border border-[#4B2419]/20 bg-[#FFF3E8] hover:bg-[#F6DDC8]/60 text-[#321B15] font-sans text-sm font-semibold transition-colors"
            >
              Browse Brownies
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
