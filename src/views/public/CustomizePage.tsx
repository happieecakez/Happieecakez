import React from "react";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { LiveBrownieCustomizer } from "@/components/customize/LiveBrownieCustomizer";

export const CustomizePage: React.FC = () => {
  const { data } = useAppData();
  const settings = data?.settings;
  const brand = settings?.brandName || "Happiee-Cakez";

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Brownies", url: "/brownies" },
      { name: "Enquire for a Custom Brownie", url: "/customize" },
    ],
    settings?.canonicalBaseUrl
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden py-10 sm:py-14 lg:py-16"
      style={{
        backgroundColor: "#FFF8F2",
        backgroundImage:
          "radial-gradient(ellipse at 18% 18%, rgba(251, 228, 210, 0.75) 0%, transparent 55%), radial-gradient(ellipse at 85% 28%, rgba(249, 222, 202, 0.7) 0%, transparent 52%), linear-gradient(180deg, #FFF8F2 0%, #FDF2E9 100%)",
      }}
    >
      <SeoHead
        title={settings?.customizeTitle || `Enquire for a Custom Brownie | ${brand}`}
        description={
          settings?.customizeDescription ||
          "Have a unique idea? Tell us what you're looking for, and we'll create a brownie just for you."
        }
        path="/customize"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
      />
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-12">
        <header className="relative z-10 text-center max-w-2xl mx-auto space-y-2.5">
          <p className="font-script text-[28px] sm:text-[34px] text-[#B95C44] leading-none">
            Made Just for You
          </p>
          <div className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-cocoa-700">
            <span aria-hidden="true" className="text-cocoa-400">✦</span>
            <span>Bespoke Brownie Atelier</span>
            <span aria-hidden="true" className="text-cocoa-400">✦</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-cocoa-950 leading-tight">
            Enquire for a Custom{" "}
            <span className="whitespace-nowrap inline-flex items-center gap-2">
              <span>Brownie</span>
              <svg aria-hidden="true" viewBox="0 0 36 32" fill="none" className="w-7 h-7 sm:w-8 sm:h-8 text-[#B95C44] shrink-0">
                <path
                  d="M18 28.5C18 28.5 5 20.4 5 11.8C5 7.4 8.5 4.2 12.6 4.2C15.1 4.2 17.1 5.6 18 7.5C18.9 5.6 20.9 4.2 23.4 4.2C27.5 4.2 31 7.4 31 11.8C31 20.4 18 28.5 18 28.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-cocoa-800/85 leading-relaxed max-w-lg mx-auto">
            Have a unique idea? Tell us what you&apos;re looking for, and we&apos;ll create a brownie just for you.
          </p>
        </header>

        <LiveBrownieCustomizer />
      </div>
    </div>
  );
};
