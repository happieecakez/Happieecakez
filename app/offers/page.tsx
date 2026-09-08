import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveOffers } from "@/lib/data/adminStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { Sparkles, Calendar, ArrowRight, Tag } from "lucide-react";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { WhatsAppOfferButton } from "@/components/whatsapp";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: `Special Offers & Bundles | ${brand}`,
      description:
        "Discover exclusive seasonal discounts, assorted brownie bundle promotions, and celebration specials baked fresh by Happiee-Cakez.",
      path: "/offers",
    },
    settings
  );
}

export default async function OffersPage() {
  const [offers, settings] = await Promise.all([
    getActiveOffers(),
    getSiteSettings(),
  ]);

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Offers", url: "/offers" },
    ],
    settings.canonicalBaseUrl
  );

  return (
    <div className="bg-parchment-light min-h-screen py-10 sm:py-16">
      <JsonLd schema={breadcrumbSchema} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center gap-2 text-xs text-cocoa-700">
          <Link href="/" className="hover:text-cocoa-950 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-cocoa-950 font-medium">Special Offers</span>
        </div>

        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-200/80 border border-cocoa-900/10 text-xs font-semibold uppercase tracking-wider text-cocoa-800">
            <Tag className="w-3.5 h-3.5 text-blush-500" />
            <span>Exclusive Bakery Promotions</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cocoa-950 font-normal">
            Sweet Deals & Celebrations
          </h1>
          <p className="text-cocoa-800/85 text-base sm:text-lg leading-relaxed">
            Enjoy small-batch artisanal brownies with special celebratory pricing and combo assortments.
          </p>
        </div>

        {offers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center max-w-lg mx-auto border border-cocoa-900/10 shadow-soft space-y-4">
            <RibbonBow className="w-12 h-6 text-cocoa-900/50 mx-auto" />
            <h2 className="font-serif text-2xl text-cocoa-950 font-normal">
              No Active Promotions Right Now
            </h2>
            <p className="text-cocoa-800/80 text-sm leading-relaxed">
              We bake everything fresh to order. Check back soon for holiday specials, or enquire directly via WhatsApp for custom bulk or event pricing!
            </p>
            <div className="pt-2">
              <Link
                href="/brownies"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => {
              const discountLabel =
                offer.discountType === "percentage" && offer.discountValue
                  ? `${offer.discountValue}% OFF`
                  : offer.discountType === "fixed" && offer.discountValue
                  ? `₹${offer.discountValue} OFF`
                  : offer.offerType === "combo"
                  ? "Combo Bundle"
                  : offer.offerType === "special_price"
                  ? "Special Price"
                  : "Promotional Special";

              return (
                <div
                  key={offer.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-cocoa-900/10 shadow-soft flex flex-col justify-between hover:shadow-elevated transition-shadow"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-100 text-cocoa-950 text-xs font-bold uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-blush-600" />
                        <span>{discountLabel}</span>
                      </span>
                      {offer.featured && (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h2 className="font-serif text-2xl text-cocoa-950 font-normal">
                        <Link href={`/offers/${offer.slug}`} className="hover:text-cocoa-700 transition-colors">
                          {offer.title}
                        </Link>
                      </h2>
                      {offer.shortDescription && (
                        <p className="font-serif italic text-sm text-cocoa-700">
                          &ldquo;{offer.shortDescription}&rdquo;
                        </p>
                      )}
                      <p className="text-cocoa-800/80 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                        {offer.description}
                      </p>
                    </div>

                    {(offer.startAt || offer.endAt) && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] text-cocoa-600 bg-cream-100/70 px-2.5 py-1 rounded-full border border-cocoa-900/5">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {offer.endAt
                            ? `Valid until ${new Date(offer.endAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}`
                            : "Limited Time Offer"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-6 mt-6 border-t border-cocoa-900/10 flex flex-col gap-2.5">
                    <WhatsAppOfferButton
                      offerName={offer.title}
                      offerDescription={offer.shortDescription || offer.description}
                      size="sm"
                      variant="primary"
                      sourcePage="offers_page"
                    >
                      Claim on WhatsApp
                    </WhatsAppOfferButton>

                    <Link
                      href={`/offers/${offer.slug}`}
                      className="text-center text-xs font-semibold uppercase tracking-wider text-cocoa-800 hover:text-cocoa-950 transition-colors py-1 inline-flex items-center justify-center gap-1"
                    >
                      <span>View Offer Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
