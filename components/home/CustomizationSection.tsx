import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { customizationHighlights } from "@/data/products";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { CustomizationSectionData } from "@/types/homepage";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface CustomizationSectionProps {
  data?: CustomizationSectionData;
}

export const CustomizationSection: React.FC<CustomizationSectionProps> = ({ data }) => {
  const title = data?.title || "Your Brownie, Your Way.";
  const description =
    data?.description ||
    "Bespoke letters, milestone numbers, and celebration slabs baked to order with personalized chocolate toppings.";
  const ctaText = data?.ctaText || "Create Your Brownie";
  const ctaLink = data?.ctaLink || "/customize";
  const image =
    data?.image ||
    "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85";
  const imageAlt =
    data?.imageAlt ||
    "Custom decorated celebration brownie slab for birthdays and milestones";
  const noticeText =
    data?.noticeText || "Custom creations require 24–48 hours advance booking";

  return (
    <section className="py-16 md:py-24 bg-cream-100/60 border-b border-cocoa-900/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Visual Showcase */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="p-3 bg-parchment-light rounded-2xl border-2 border-cocoa-900/15 shadow-elevated">
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-cream-100">
                  <BoutiqueImage
                    src={image}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/70 via-transparent to-transparent pointer-events-none" />

                  {/* Floating Custom Badge */}
                  <div className="absolute top-4 left-4 bg-cocoa-900/90 backdrop-blur-sm text-cream-50 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-soft">
                    <Sparkles className="w-3.5 h-3.5 text-blush-300" />
                    <span>Pre-Order Atelier</span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-cream-50 p-3 bg-cocoa-950/80 backdrop-blur-sm rounded-lg border border-cream-200/15">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-serif text-sm font-semibold text-cream-100">
                          Letters, Numbers & Slabs
                        </p>
                        <p className="text-[11px] text-cream-300/80">
                          Handcrafted to celebrate your milestone moments
                        </p>
                      </div>
                      <RibbonBow className="w-8 h-4 text-cream-200" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Pre-order notice */}
              {noticeText && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-cocoa-800/80 bg-cream-200/80 py-2 px-4 rounded-full border border-cocoa-900/10">
                  <Clock className="w-3.5 h-3.5 text-cocoa-700" />
                  <span>{noticeText}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Customization Details */}
          <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
            <SectionHeading
              eyebrow="Bespoke Confectionery"
              title={title}
              description={description}
              align="left"
              showDivider={true}
            />

            {/* 6 Customization Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {customizationHighlights.map((item) => (
                <div
                  key={item.id}
                  className="bg-parchment-light/90 p-4 rounded-xl border border-cocoa-900/10 hover:border-cocoa-900/30 transition-all space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cocoa-800 shrink-0" />
                    <h3 className="font-serif text-base font-semibold text-cocoa-950">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs text-cocoa-800/80 pl-6 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Button href={ctaLink} variant="primary" size="lg" className="group">
                <span>{ctaText}</span>
                <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
              </Button>
              <Link
                href="/about"
                className="text-sm font-medium text-cocoa-800 hover:text-cocoa-950 underline underline-offset-4 text-center sm:text-left py-2"
              >
                Learn how we bake our small batches &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
