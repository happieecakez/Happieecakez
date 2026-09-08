import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RibbonBow, CocoaPodBotanical } from "@/components/ui/BrandFlourishes";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { HeroSectionData } from "@/types/homepage";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface HeroProps {
  data?: HeroSectionData;
}

export const Hero: React.FC<HeroProps> = ({ data }) => {
  const heading = data?.heading || "Brownies Made for Happy Moments.";
  const description =
    data?.description ||
    "Handcrafted brownies, thoughtful flavours and custom creations made specially for you with pure chocolate and small-batch care.";
  const badgeText =
    data?.badgeText || "Boutique Artisan Bakery • \"Your Daily Dose of Happiness\"";
  const primaryCtaText = data?.primaryCtaText || "Explore Brownies";
  const primaryCtaLink = data?.primaryCtaLink || "/brownies";
  const secondaryCtaText = data?.secondaryCtaText || "Create Your Brownie";
  const secondaryCtaLink = data?.secondaryCtaLink || "/customize";
  const image =
    data?.image ||
    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85";
  const imageAlt =
    data?.imageAlt || "Happiee-Cakez handcrafted fudgy brownies with crinkly tops";

  return (
    <section className="relative overflow-hidden bg-parchment-light pt-8 pb-16 md:pt-14 md:pb-24 border-b border-cocoa-900/10">
      {/* Background cocoa pod engravings */}
      <div className="absolute top-2 left-0 pointer-events-none hidden sm:block opacity-15">
        <CocoaPodBotanical className="w-48 h-64 text-cocoa-800" orientation="left" />
      </div>
      <div className="absolute -bottom-10 right-0 pointer-events-none hidden sm:block opacity-15">
        <CocoaPodBotanical className="w-56 h-72 text-cocoa-800" orientation="right" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Editorial Content */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
            {/* Top Brand Flourish Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-200/80 border border-cocoa-800/15 text-cocoa-900 text-xs font-medium tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-blush-500" />
              <span>{badgeText}</span>
            </div>

            {/* Editorial Heading */}
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-cocoa-950 font-normal tracking-tight leading-[1.12]">
              {heading}
            </h1>

            {/* Supporting Copy */}
            <p className="text-cocoa-800/85 text-lg sm:text-xl font-normal leading-relaxed max-w-xl">
              {description}
            </p>

            <OrnamentalDivider className="my-1 justify-start" />

            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto pt-2">
              <Button href={primaryCtaLink} variant="primary" size="lg" className="group">
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button href={secondaryCtaLink} variant="secondary" size="lg">
                {secondaryCtaText}
              </Button>
            </div>

            {/* Trust Highlights */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-cocoa-900/10 w-full max-w-lg">
              <div>
                <span className="block font-serif text-lg font-semibold text-cocoa-950">100% Real</span>
                <span className="text-xs text-cocoa-700/80">Couverture Chocolate</span>
              </div>
              <div>
                <span className="block font-serif text-lg font-semibold text-cocoa-950">Eggless</span>
                <span className="text-xs text-cocoa-700/80">Options on Request</span>
              </div>
              <div>
                <span className="block font-serif text-lg font-semibold text-cocoa-950">Small Batch</span>
                <span className="text-xs text-cocoa-700/80">Fresh Daily Baking</span>
              </div>
            </div>
          </div>

          {/* Right Asymmetrical Editorial Composition */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Decorative Frame */}
              <div className="relative p-3 sm:p-4 bg-cream-100/90 rounded-2xl border-2 border-cocoa-900/15 shadow-boutique">
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden shadow-inner bg-cream-100">
                  <BoutiqueImage
                    src={image}
                    alt={imageAlt}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  {/* Subtle warm vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/60 via-transparent to-transparent pointer-events-none" />

                  {/* Floating Tag inside picture */}
                  <div className="absolute bottom-4 left-4 right-4 bg-cream-50/95 backdrop-blur-sm p-3.5 rounded-lg border border-cocoa-900/10 shadow-soft">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-serif text-sm font-semibold text-cocoa-950">
                          Handcrafted with Love
                        </p>
                        <p className="text-xs text-cocoa-700/80">
                          Fudgy textures & rich cocoa notes
                        </p>
                      </div>
                      <RibbonBow className="w-8 h-4 text-cocoa-900" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Offset Decorative Badge */}
              <div className="absolute -top-4 -right-4 sm:-top-5 sm:-right-5 bg-cocoa-900 text-cream-50 rounded-full w-20 h-20 sm:w-24 sm:h-24 p-2 flex flex-col items-center justify-center text-center shadow-elevated border-2 border-cream-100 select-none transform rotate-6">
                <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-cream-300">Fresh</span>
                <span className="font-serif text-xs sm:text-sm font-bold text-cream-50">Baked</span>
                <span className="text-[9px] sm:text-[10px] text-blush-300">To Order</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
