import React from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { ProductImage } from "@/components/ui/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowRight, Check } from "lucide-react";

import { SignatureSectionData } from "@/types/homepage";

interface SignatureSectionProps {
  data?: SignatureSectionData;
}

export const SignatureSection: React.FC<SignatureSectionProps> = ({ data }) => {
  const chessBrownie = products.find((p) => p.id === "chess-brownie");
  const brownieBites = products.find((p) => p.id === "brownie-bites-with-dip");

  const eyebrow = data?.eyebrow ?? "Crafted House Specialties";
  const title = data?.title ?? "Signature Brownies";
  const description =
    data?.description ??
    "A few favourites made for those moments when ordinary chocolate just won't do.";

  return (
    <section className="py-16 md:py-24 bg-cream-50/70 border-b border-cocoa-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
        />

        <div className="mt-14 space-y-12">
          
          {/* 1. Large Primary Featured Product: Chess Brownie */}
          {chessBrownie && (
            <div className="bg-parchment-light rounded-2xl border-2 border-cocoa-900/15 overflow-hidden shadow-elevated">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                
                {/* Large Featured Image */}
                <div className="lg:col-span-7 relative h-80 sm:h-96 lg:h-[480px]">
                  <ProductImage
                    src={chessBrownie.imageUrl}
                    alt={chessBrownie.imageAlt}
                    aspectRatio="square"
                    className="w-full h-full rounded-none"
                  />
                  <div className="absolute top-4 left-4 bg-cocoa-900 text-cream-50 text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full shadow-soft">
                    Specialty Feature
                  </div>
                </div>

                {/* Editorial Details */}
                <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {chessBrownie.badges?.map((b, i) => (
                      <Badge key={i} variant={b.variant || "cocoa"}>
                        {b.label}
                      </Badge>
                    ))}
                  </div>

                  <h3 className="font-serif text-3xl sm:text-4xl text-cocoa-950 font-normal leading-tight">
                    {chessBrownie.name}
                  </h3>

                  {chessBrownie.tagline && (
                    <p className="font-serif italic text-cocoa-800 text-base sm:text-lg">
                      &ldquo;{chessBrownie.tagline}&rdquo;
                    </p>
                  )}

                  <p className="text-cocoa-800/85 text-sm sm:text-base leading-relaxed">
                    {chessBrownie.description}
                  </p>

                  {chessBrownie.flavourNotes && (
                    <div className="pt-1">
                      <span className="text-xs uppercase tracking-wider font-semibold text-cocoa-900 block mb-2">
                        Texture & Profile:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {chessBrownie.flavourNotes.map((note, nIdx) => (
                          <span
                            key={nIdx}
                            className="inline-flex items-center text-xs bg-cream-200/90 text-cocoa-900 px-3 py-1 rounded-full border border-cocoa-900/10 font-medium"
                          >
                            <Check className="w-3 h-3 text-cocoa-700 mr-1.5" />
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-1">
                    <span className="font-serif text-2xl font-semibold text-cocoa-950">
                      {chessBrownie.price ? `₹${chessBrownie.price}` : (chessBrownie.priceLabel || "Price on enquiry")}
                    </span>
                    <span className="text-xs text-cocoa-700/80 uppercase tracking-wider">
                      • {chessBrownie.weights?.join(" / ")}
                    </span>
                  </div>

                  {/* Actions: View Brownie + WhatsApp */}
                  <div className="pt-4 border-t border-cocoa-900/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Link
                      href={`/brownies/${chessBrownie.slug}`}
                      className="inline-flex items-center justify-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 px-5 py-3 rounded-full border border-cocoa-900/20 bg-cream-100 hover:bg-cream-200 transition-colors group"
                    >
                      <span>View Brownie</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <WhatsAppButton
                      productOrder={{
                        productName: chessBrownie.name,
                        weight: chessBrownie.weights?.[0],
                        priceShown: chessBrownie.price ? `₹${chessBrownie.price}` : (chessBrownie.priceLabel || "Price on enquiry"),
                        eggless: chessBrownie.egglessAvailable,
                        quantity: 1,
                      }}
                      size="md"
                      variant="primary"
                    >
                      Enquire for {chessBrownie.name}
                    </WhatsAppButton>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* 2. Asymmetric Secondary Product: Brownie Bites with Dip */}
          {brownieBites && (
            <div className="bg-cream-100/70 rounded-2xl border border-cocoa-900/15 p-6 sm:p-8 lg:p-10 shadow-soft">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                
                <div className="md:col-span-5 order-2 md:order-1 space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="blush">Sharing Favourite</Badge>
                    <Badge variant="cocoa">Signature</Badge>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
                    {brownieBites.name}
                  </h3>

                  <p className="font-serif italic text-cocoa-800 text-sm sm:text-base">
                    &ldquo;{brownieBites.tagline}&rdquo;
                  </p>

                  <p className="text-cocoa-800/85 text-xs sm:text-sm leading-relaxed">
                    {brownieBites.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {(brownieBites.weights || brownieBites.weightOptions || []).map((w, wi) => (
                      <span
                        key={wi}
                        className="text-xs bg-parchment-light border border-cocoa-900/10 px-2.5 py-1 rounded text-cocoa-900 font-medium"
                      >
                        {w}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <span className="font-serif text-xl font-semibold text-cocoa-950">
                      {brownieBites.price ? `₹${brownieBites.price}` : (brownieBites.priceLabel || "Price on enquiry")}
                    </span>
                    <span className="text-xs text-cocoa-700/80 uppercase tracking-wider">
                      • {brownieBites.weights?.join(" / ")}
                    </span>
                  </div>

                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/brownies/${brownieBites.slug}`}
                      className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 px-4 py-2.5 rounded-full border border-cocoa-900/20 bg-cream-50 hover:bg-cream-200 transition-colors group"
                    >
                      <span>View Brownie</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <WhatsAppButton
                      productOrder={{
                        productName: brownieBites.name,
                        weight: brownieBites.weights?.[0],
                        priceShown: brownieBites.price ? `₹${brownieBites.price}` : (brownieBites.priceLabel || "Price on enquiry"),
                        eggless: brownieBites.egglessAvailable,
                        quantity: 1,
                      }}
                      size="sm"
                      variant="primary"
                    >
                      Enquire for Mini Bites
                    </WhatsAppButton>
                  </div>
                </div>

                <div className="md:col-span-7 order-1 md:order-2">
                  <div className="rounded-xl overflow-hidden border border-cocoa-900/10 shadow-soft">
                    <ProductImage
                      src={brownieBites.imageUrl}
                      alt={brownieBites.imageAlt}
                      aspectRatio="wide"
                    />
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
