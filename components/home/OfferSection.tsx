import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { getFeaturedOffer } from "@/lib/data/adminStore";
import { WhatsAppOfferButton } from "@/components/whatsapp";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { OfferSectionData } from "@/types/homepage";

interface OfferSectionProps {
  data?: OfferSectionData;
}

export const OfferSection = async ({ data }: OfferSectionProps) => {
  const featuredOffer = await getFeaturedOffer();

  // If no active featured offer exists, automatically hide the section completely
  if (!featuredOffer) {
    return null;
  }

  const discountLabel =
    featuredOffer.discountType === "percentage" && featuredOffer.discountValue
      ? `${featuredOffer.discountValue}% OFF`
      : featuredOffer.discountType === "fixed" && featuredOffer.discountValue
      ? `₹${featuredOffer.discountValue} OFF`
      : featuredOffer.offerType === "combo"
      ? "Combo Offer"
      : featuredOffer.offerType === "special_price"
      ? "Special Price"
      : "Featured Special";

  const title = data?.headingOverride?.trim() || featuredOffer.title;
  const description = data?.descriptionOverride?.trim() || featuredOffer.description;

  return (
    <section className="py-14 md:py-18 bg-cream-100/70 border-b border-cocoa-900/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-parchment-light rounded-2xl border-2 border-cocoa-900/15 p-8 sm:p-12 shadow-soft text-center overflow-hidden">
          <RibbonBow className="w-10 h-5 text-cocoa-900 mx-auto mb-3" />

          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 bg-blush-200 text-cocoa-950 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blush-700" />
              <span>{discountLabel}</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl text-cocoa-950 font-normal">
              {title}
            </h2>

            {featuredOffer.shortDescription && !data?.descriptionOverride && (
              <p className="font-serif italic text-base text-cocoa-800">
                &ldquo;{featuredOffer.shortDescription}&rdquo;
              </p>
            )}

            <p className="text-cocoa-800/85 text-sm sm:text-base leading-relaxed">
              {description}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <WhatsAppOfferButton
                offerName={featuredOffer.title}
                offerDescription={
                  featuredOffer.shortDescription || featuredOffer.description
                }
                size="md"
                variant="primary"
                sourcePage="homepage_offer"
              >
                Enquire About This Offer
              </WhatsAppOfferButton>

              <Link
                href={`/offers/${featuredOffer.slug}`}
                className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 px-4 py-2.5 transition-colors group"
              >
                <span>View Offer Details</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
