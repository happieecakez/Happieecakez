import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CustomizationSectionData } from "@/types/homepage";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface CustomizationSectionProps {
  data?: CustomizationSectionData;
}

export const CustomizationSection: React.FC<CustomizationSectionProps> = ({ data }) => {
  const eyebrow = "Customize Your Own";
  const title = data?.title || "Create Your Perfect Brownie";
  const description =
    data?.description ||
    "Have a unique idea? Tell us your flavour, shape, occasion or personal touch — and we'll craft it fresh just for you.";
  const ctaText = data?.ctaText || "Customize Now";
  const ctaLink = data?.ctaLink || "/customize";
  const image =
    data?.image && !data.image.includes("unsplash.com")
      ? data.image
      : "/customizer/previews/classic-fudge-drizzle.jpg";

  return (
    <section className="relative bg-[#F7EFE8] py-16 md:py-24 overflow-hidden">
      {/* Top Organic Wavy Edge */}
      <div className="absolute top-0 left-0 right-0 pointer-events-none leading-none rotate-180">
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          className="w-full h-6 sm:h-9 text-[#FBF9F5]"
          preserveAspectRatio="none"
        >
          <path
            d="M0 24C280 48 560 0 840 22C1120 44 1300 10 1440 26V44H0V24Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Brownie Photography */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] sm:aspect-[5/4] rounded-3xl overflow-hidden shadow-boutique border border-cocoa-900/10 bg-cream-100">
              <BoutiqueImage
                src={image}
                alt="Handcrafted artisanal brownie with chocolate drizzle"
                fill
                containerClassName="w-full h-full"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right Editorial Copy */}
          <div className="lg:col-span-6 space-y-4 text-left">
            <p className="font-script text-[28px] sm:text-[32px] text-[#B95C44] leading-none">
              Baked just the way you like
            </p>

            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-cocoa-700">
              <span aria-hidden="true" className="text-cocoa-400">✦</span>
              <span>{eyebrow}</span>
              <span aria-hidden="true" className="text-cocoa-400">✦</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-cocoa-950 font-normal leading-tight">
              {title}
            </h2>

            <p className="text-cocoa-800/85 text-base leading-relaxed max-w-md">
              {description}
            </p>

            <div className="pt-2">
              <Link
                href={ctaLink}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-cocoa-900 hover:bg-cocoa-800 text-cream-50 text-sm font-semibold shadow-soft transition-all"
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Organic Wavy Edge */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-none">
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          className="w-full h-6 sm:h-9 text-[#FBF9F5]"
          preserveAspectRatio="none"
        >
          <path
            d="M0 24C280 48 560 0 840 22C1120 44 1300 10 1440 26V44H0V24Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
};
