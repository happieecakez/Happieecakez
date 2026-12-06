import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Award, Flame, SlidersHorizontal } from "lucide-react";
import { HeroSectionData } from "@/types/homepage";
import { HeroHandwritingPhrase } from "@/components/home/HeroHandwritingPhrase";

interface HeroProps {
  data?: HeroSectionData;
}

export const Hero: React.FC<HeroProps> = ({ data }) => {
  const description =
    data?.description ||
    "Artisanal, fudgy and irresistibly chocolatey brownies for every mood and every celebration.";
  const primaryCtaText = data?.primaryCtaText || "Explore Brownies";
  const primaryCtaLink = data?.primaryCtaLink || "/brownies";
  const secondaryCtaText = data?.secondaryCtaText || "Customize Yours";
  const secondaryCtaLink = data?.secondaryCtaLink || "/customize";

  return (
    <section
      className="relative overflow-hidden bg-[#F7EAE1] pt-12 pb-24 md:pt-20 md:pb-28 lg:py-28 min-h-[540px] lg:min-h-[600px] flex items-center"
    >
      {/* Optimized responsive Hero background image with high fetch priority for LCP */}
      <Image
        src="/images/backgrounds/hero-background.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[18%_bottom] md:object-left lg:object-center pointer-events-none select-none"
      />
      {/* Subtle cream overlay on smaller screens for text readability; transparent on desktop negative-space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FBF9F5]/90 via-[#FBF9F5]/70 to-[#FBF9F5]/55 lg:bg-gradient-to-r lg:from-transparent lg:via-[#FBF9F5]/30 lg:to-[#FBF9F5]/75"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Position editorial text in the clean right negative-space area */}
        <div className="lg:ml-auto lg:w-[54%] xl:w-[50%] flex flex-col items-start text-left space-y-6 bg-[#FBF9F5]/75 lg:bg-transparent backdrop-blur-[2px] lg:backdrop-blur-none p-6 sm:p-8 lg:p-0 rounded-3xl lg:rounded-none border border-cocoa-900/10 lg:border-none shadow-soft lg:shadow-none">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-cocoa-800">
            <span aria-hidden="true" className="text-cocoa-500">✦</span>
            <span>Handcrafted Brownies</span>
            <span aria-hidden="true" className="text-cocoa-500">✦</span>
          </div>

          <h1 className="leading-[1.06]">
            <HeroHandwritingPhrase />
          </h1>

          <p className="text-cocoa-900/85 text-base sm:text-lg leading-relaxed max-w-md">
            {description}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href={primaryCtaLink}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-cocoa-900 hover:bg-cocoa-800 text-cream-50 text-sm font-semibold shadow-soft transition-all"
            >
              <span>{primaryCtaText}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href={secondaryCtaLink}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-cocoa-900/25 bg-white/85 hover:bg-white text-cocoa-950 text-sm font-semibold transition-all"
            >
              <span>{secondaryCtaText}</span>
            </Link>
          </div>

          {/* Three Brand Highlights */}
          <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-5 border-t border-cocoa-900/15 w-full max-w-lg">
            <div className="flex flex-col items-start gap-1.5">
              <div className="w-9 h-9 rounded-full border border-cocoa-900/15 bg-white/90 flex items-center justify-center text-cocoa-800">
                <Award className="w-4 h-4" />
              </div>
              <span className="font-serif text-xs sm:text-sm font-semibold text-cocoa-950 leading-tight">
                Premium Ingredients
              </span>
              <span className="text-[11px] text-cocoa-800/80 leading-tight">
                Only the finest, always
              </span>
            </div>

            <div className="flex flex-col items-start gap-1.5">
              <div className="w-9 h-9 rounded-full border border-cocoa-900/15 bg-white/90 flex items-center justify-center text-cocoa-800">
                <Flame className="w-4 h-4" />
              </div>
              <span className="font-serif text-xs sm:text-sm font-semibold text-cocoa-950 leading-tight">
                Freshly Baked
              </span>
              <span className="text-[11px] text-cocoa-800/80 leading-tight">
                Made to order
              </span>
            </div>

            <div className="flex flex-col items-start gap-1.5">
              <div className="w-9 h-9 rounded-full border border-cocoa-900/15 bg-white/90 flex items-center justify-center text-cocoa-800">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <span className="font-serif text-xs sm:text-sm font-semibold text-cocoa-950 leading-tight">
                Customizable
              </span>
              <span className="text-[11px] text-cocoa-800/80 leading-tight">
                Create your own
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Soft Organic Bottom Divider */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-none">
        <svg
          viewBox="0 0 1440 56"
          fill="none"
          className="w-full h-7 sm:h-11 text-[#FBF9F5]"
          preserveAspectRatio="none"
        >
          <path
            d="M0 32C240 60 480 4 720 28C960 52 1200 10 1440 34V56H0V32Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
};
