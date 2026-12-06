import React from "react";
import { Link } from "react-router-dom";
import { BUSINESS_CONFIG } from "@/config/business";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { FaqAccordionClient, FaqCategory } from "@/components/faq/FaqAccordionClient";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export const FaqPage: React.FC = () => {
  const { data } = useAppData();
  const settings = data?.settings;
  const brand = settings?.brandName || BUSINESS_CONFIG.name;
  const phoneDisplay = settings?.phoneDisplay || BUSINESS_CONFIG.phoneDisplay;
  const email = settings?.email || BUSINESS_CONFIG.email;
  const hours = settings?.operatingHours || BUSINESS_CONFIG.kitchenHours;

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
      category: "Offers & Ordering",
      items: [
        {
          id: "offers-how",
          question: "How do offers and promotions work?",
          answer:
            "Active seasonal deals and combo boxes appear on our Offers page. Simply click 'Enquire on WhatsApp' on any active offer to confirm availability.",
        },
      ],
    },
  ];

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "FAQs", url: "/faq" },
    ],
    settings?.canonicalBaseUrl
  );

  return (
    <div className="bg-[#FBF9F5] min-h-screen py-12 sm:py-16 lg:py-20">
      <SeoHead
        title={`FAQs | ${brand}`}
        description={`Frequently asked questions about ${brand} handmade brownies, custom enquiries, offers, and contacting our bakery.`}
        path="/faq"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
      />
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="text-center space-y-2.5">
          <p className="font-script text-[28px] sm:text-[34px] text-[#B95C44] leading-none">
            Helpful Answers
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#2B1712]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-[#49352D]/80">
            Everything you need to know about our brownies, custom orders, and WhatsApp enquiries.
          </p>
        </header>

        <FaqAccordionClient categories={faqCategories} />

        <div className="bg-[#FFFDF9] border border-[#E9DED4] rounded-3xl p-6 sm:p-8 text-center space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B1712]">
            Still have a question?
          </h2>
          <p className="text-sm text-[#49352D]/80">
            Message us directly on WhatsApp or visit our{" "}
            <Link to="/contact" className="underline font-medium text-[#4A2419]">
              Contact page
            </Link>
            .
          </p>
          <WhatsAppButton size="md" variant="primary">
            Chat on WhatsApp
          </WhatsAppButton>
        </div>
      </div>
    </div>
  );
};
