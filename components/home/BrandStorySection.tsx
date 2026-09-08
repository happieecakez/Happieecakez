import React from "react";
import { RibbonBow, BrandSparkle } from "@/components/ui/BrandFlourishes";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { BrandStorySectionData } from "@/types/homepage";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface BrandStorySectionProps {
  data?: BrandStorySectionData;
}

export const BrandStorySection: React.FC<BrandStorySectionProps> = ({ data }) => {
  const tagline = data?.tagline || "The Happiee-Cakez Kitchen";
  const title = data?.title || "A Little Bit of Happiness, Baked In.";
  const paragraphs = data?.paragraphs?.length
    ? data.paragraphs
    : [
        "At Happiee-Cakez, we believe that special moments deserve more than ordinary sweets. We bake handcrafted brownies with thoughtful flavours and bespoke creations made specially for you.",
        "Every batch begins with real chocolate couverture, slow melted and folded with care. We intentionally bake in small quantities to preserve the fudgy, rich interior and the delicate paper-thin crinkly crust that chocolate lovers cherish.",
        "From custom letter and number brownies that mark cherished birthdays to thoughtfully packaged gift boxes and quiet evening treats, our brownies are baked to be your daily dose of happiness.",
      ];
  const image = data?.image || "/images/brand-poster.jpeg";
  const imageAlt = data?.imageAlt || "Happiee-Cakez authentic artisan brownie menu poster";

  return (
    <section className="py-16 md:py-24 bg-cream-50/80 border-b border-cocoa-900/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Brand Philosophy & Story */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-cocoa-700/80">
              <BrandSparkle className="w-3 h-3 text-cocoa-700/60" />
              <span>{tagline}</span>
              <BrandSparkle className="w-3 h-3 text-cocoa-700/60" />
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cocoa-950 font-normal leading-tight">
              {title}
            </h2>

            <OrnamentalDivider className="justify-start my-2" />

            <div className="space-y-4 text-cocoa-800/85 text-base sm:text-lg leading-relaxed">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Subtle Value Pillars */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4 border-t border-cocoa-900/10 text-sm">
              <div className="space-y-1">
                <span className="font-serif font-semibold text-cocoa-950 block">Pure Chocolate</span>
                <span className="text-xs text-cocoa-700/80">Never mass shortcuts</span>
              </div>
              <div className="space-y-1">
                <span className="font-serif font-semibold text-cocoa-950 block">Small-Batch Care</span>
                <span className="text-xs text-cocoa-700/80">Freshly baked to order</span>
              </div>
              <div className="space-y-1">
                <span className="font-serif font-semibold text-cocoa-950 block">Bespoke Celebrations</span>
                <span className="text-xs text-cocoa-700/80">Personalized letters & slabs</span>
              </div>
            </div>
          </div>

          {/* Large Authentic Food Imagery & Brand Poster Mount */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm sm:max-w-md">
              <div className="bg-parchment-light p-4 rounded-2xl shadow-boutique border-2 border-cocoa-900/15 relative">
                <div className="relative aspect-[3/4] rounded-lg overflow-hidden border border-cocoa-900/10 bg-parchment-light">
                  <BoutiqueImage
                    src={image}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-contain"
                  />
                </div>

                <div className="mt-4 pt-3 border-t border-cocoa-900/10 flex items-center justify-between text-cocoa-900">
                  <div>
                    <p className="font-serif text-sm font-semibold">The Original Kitchen Menu</p>
                    <p className="text-[11px] text-cocoa-700/80">Happiee-Cakez • 9150045343</p>
                  </div>
                  <RibbonBow className="w-8 h-4 text-cocoa-900" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
