import React from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { ProductImage } from "@/components/ui/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowRight, Sparkles } from "lucide-react";

import { CollectionSectionData } from "@/types/homepage";

interface FlavoursSectionProps {
  data?: CollectionSectionData;
}

export const FlavoursSection: React.FC<FlavoursSectionProps> = ({ data }) => {
  // Products in the collection (excluding signature)
  const collectionProducts = products.filter((p) => !p.isSignature);

  // 1. Featured Showpiece: Assorted Brownie Box
  const featuredBox = products.find((p) => p.id === "assorted-brownie-box");

  // 2. Specialty Trio: Brookie, Salted Caramel, Choco Lava
  const specialtyTrio = products.filter((p) =>
    ["brookie-brownie", "salted-caramel-brownie", "choco-lava-brownie"].includes(p.id)
  );

  // 3. Gourmet Flavours: Dark, White, Almond, Pistachio, Nutella, Biscoff, Oreo, Classic Fudge, Slab
  const gourmetFlavours = collectionProducts.filter(
    (p) =>
      p.id !== "assorted-brownie-box" &&
      !["brookie-brownie", "salted-caramel-brownie", "choco-lava-brownie"].includes(p.id)
  );

  const eyebrow = data?.eyebrow ?? "Handcrafted Collection";
  const title = data?.title ?? "Find Your Chocolate Mood.";
  const description =
    data?.description ??
    "From pure dark couverture fudge to slow-cooked salted caramels and toasted nutty textures, explore our full flavour palette.";

  return (
    <section className="py-16 md:py-24 bg-parchment-light border-b border-cocoa-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
        />

        {/* 1. FEATURED PRODUCT: Assorted Brownie Box */}
        {featuredBox && (
          <div className="mt-12 bg-cream-100 rounded-2xl border-2 border-cocoa-900/15 overflow-hidden shadow-elevated">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              
              <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col items-start space-y-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 bg-blush-300 text-cocoa-950 font-semibold px-2.5 py-0.5 rounded-full text-xs uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    Featured Sampler
                  </span>
                  <Badge variant="sage">Eggless Available</Badge>
                </div>

                <h3 className="font-serif text-3xl sm:text-4xl text-cocoa-950 font-normal">
                  {featuredBox.name}
                </h3>
                <p className="font-serif italic text-cocoa-800 text-lg">
                  &ldquo;{featuredBox.tagline}&rdquo;
                </p>

                <p className="text-cocoa-800/85 text-base leading-relaxed max-w-xl">
                  {featuredBox.description}
                </p>

                <div className="w-full pt-2">
                  <span className="text-xs uppercase tracking-wider font-semibold text-cocoa-700 block mb-2">
                    Available Box Sizes:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(featuredBox.weights || featuredBox.weightOptions || []).map((opt, i) => (
                      <span
                        key={i}
                        className="text-xs bg-parchment-light px-3 py-1.5 rounded-md border border-cocoa-900/10 text-cocoa-900 font-medium"
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <span className="font-serif text-2xl font-semibold text-cocoa-950">
                    {featuredBox.price ? `₹${featuredBox.price}` : (featuredBox.priceLabel || "Price on enquiry")}
                  </span>
                  <span className="text-xs text-cocoa-700/80 uppercase tracking-wider">
                    • {featuredBox.weights?.join(" / ")}
                  </span>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                  <Link
                    href={`/brownies/${featuredBox.slug}`}
                    className="inline-flex items-center justify-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 px-5 py-3 rounded-full border border-cocoa-900/20 bg-cream-50 hover:bg-cream-200 transition-colors group"
                  >
                    <span>View Brownie</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
                  </Link>

                  <WhatsAppButton
                    productOrder={{
                      productName: featuredBox.name,
                      weight: featuredBox.weights?.[0],
                      priceShown: featuredBox.price ? `₹${featuredBox.price}` : (featuredBox.priceLabel || "Price on enquiry"),
                      eggless: featuredBox.egglessAvailable,
                      quantity: 1,
                    }}
                    variant="primary"
                    size="md"
                  >
                    Enquire for Box
                  </WhatsAppButton>
                </div>
              </div>

              <div className="lg:col-span-5 relative h-72 sm:h-96 lg:h-full min-h-[360px]">
                <ProductImage
                  src={featuredBox.imageUrl}
                  alt={featuredBox.imageAlt}
                  aspectRatio="square"
                  className="w-full h-full rounded-none"
                />
              </div>

            </div>
          </div>
        )}

        {/* 2. ASYMMETRICAL SPECIALTY TRIO */}
        <div className="mt-14">
          <div className="flex items-center justify-between mb-8 pb-3 border-b border-cocoa-900/10">
            <div>
              <h3 className="font-serif text-2xl text-cocoa-950 font-normal">
                Trending Flavours & Swirls
              </h3>
              <p className="text-xs text-cocoa-700/80 mt-0.5">
                Artisanal textures folded with rich inclusions
              </p>
            </div>
            <Link
              href="/brownies"
              className="hidden sm:inline-flex items-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 group"
            >
              Full Menu <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {specialtyTrio.map((item) => (
              <div
                key={item.id}
                className="bg-cream-50/90 rounded-xl border border-cocoa-900/10 p-5 flex flex-col justify-between hover:shadow-elevated transition-all duration-300 group"
              >
                <div>
                  <div className="overflow-hidden rounded-lg mb-4">
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      aspectRatio="wide"
                    />
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    {item.badges?.map((b, bi) => (
                      <Badge key={bi} variant={b.variant || "cocoa"}>
                        {b.label}
                      </Badge>
                    ))}
                  </div>

                  <h4 className="font-serif text-xl text-cocoa-950 font-normal group-hover:text-cocoa-800 transition-colors">
                    {item.name}
                  </h4>
                  <p className="text-xs text-cocoa-700/80 italic mt-0.5">
                    {item.tagline}
                  </p>
                  <p className="text-sm text-cocoa-800/85 mt-2 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-cocoa-900/10 flex items-center justify-between">
                  <span className="text-xs font-semibold text-cocoa-950">
                    {item.price ? `₹${item.price}` : (item.priceLabel || "Price on enquiry")}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/brownies/${item.slug}`}
                      className="text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 group-hover:underline"
                    >
                      View &rarr;
                    </Link>

                    <WhatsAppButton
                      productOrder={{
                        productName: item.name,
                        weight: item.weights?.[0],
                        priceShown: item.price ? `₹${item.price}` : (item.priceLabel || "Price on enquiry"),
                        eggless: item.egglessAvailable,
                        quantity: 1,
                      }}
                      size="sm"
                      variant="subtle"
                    >
                      Enquire
                    </WhatsAppButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. EDITORIAL MENU LISTING: Couvertures, Nuts, & Slabs */}
        <div className="mt-16 bg-cream-100/60 rounded-2xl p-6 sm:p-10 border border-cocoa-900/10">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-cocoa-700">
              The Full Flavour Catalogue
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-cocoa-950 mt-1">
              Classics, Roasted Nuts & Celebration Slabs
            </h3>
            <p className="text-sm text-cocoa-800/80 mt-1">
              Freshly baked in individual portions, custom weights, or celebration slabs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8">
            {gourmetFlavours.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 pb-6 border-b border-cocoa-900/10 group"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/brownies/${item.slug}`}
                      className="font-serif text-lg text-cocoa-950 font-medium group-hover:text-cocoa-700 transition-colors"
                    >
                      {item.name}
                    </Link>
                    {item.dietary === "both" && (
                      <Badge variant="sage">Eggless Opt.</Badge>
                    )}
                  </div>

                  <p className="text-xs text-cocoa-700/80 italic">
                    {item.tagline}
                  </p>

                  <p className="text-xs text-cocoa-800/85 leading-relaxed">
                    {item.description}
                  </p>

                  {item.flavourNotes && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.flavourNotes.map((n, ni) => (
                        <span
                          key={ni}
                          className="text-[10px] text-cocoa-700/80 bg-cream-200/80 px-2 py-0.5 rounded"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="shrink-0 flex flex-col items-end gap-2">
                  <span className="text-xs font-semibold text-cocoa-950">
                    {item.price ? `₹${item.price}` : (item.priceLabel || "Price on enquiry")}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/brownies/${item.slug}`}
                      className="text-[11px] font-semibold text-cocoa-800 hover:text-cocoa-950 underline underline-offset-2"
                    >
                      View
                    </Link>

                    <WhatsAppButton
                      productOrder={{
                        productName: item.name,
                        weight: item.weights?.[0],
                        priceShown: item.price ? `₹${item.price}` : (item.priceLabel || "Price on enquiry"),
                        eggless: item.egglessAvailable,
                        quantity: 1,
                      }}
                      size="sm"
                      variant="subtle"
                    >
                      Enquire
                    </WhatsAppButton>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA: View All Brownies */}
          <div className="mt-10 pt-6 border-t border-cocoa-900/10 text-center">
            <Link
              href="/brownies"
              className="inline-flex items-center justify-center font-medium rounded-full tracking-wide transition-all duration-200 text-sm px-8 py-3.5 gap-2 bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 shadow-soft"
            >
              <span>View All Brownies</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
};
