import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getOfferBySlug, getAdminProducts, getOfferStatus } from "@/lib/data/adminStore";
import { WhatsAppOfferButton } from "@/components/whatsapp";
import { ProductCard } from "@/components/products/ProductCard";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { Sparkles, Calendar, ArrowRight, ArrowLeft, Clock } from "lucide-react";

import { getSiteSettings } from "@/lib/data/settingsStore";
import { generateOfferMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

export const revalidate = 30;

interface OfferDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: OfferDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [offer, settings] = await Promise.all([
    getOfferBySlug(slug),
    getSiteSettings(),
  ]);

  if (!offer) {
    return {
      title: "Offer Not Found | Happiee-Cakez",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return generateOfferMetadata(offer, settings);
}

export default async function OfferDetailPage({ params }: OfferDetailPageProps) {
  const { slug } = await params;
  const [offer, allProducts, settings] = await Promise.all([
    getOfferBySlug(slug),
    getAdminProducts(),
    getSiteSettings(),
  ]);

  if (!offer) {
    notFound();
  }

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Brownies", url: "/brownies" },
      { name: offer.title, url: `/offers/${offer.slug}` },
    ],
    settings.canonicalBaseUrl
  );

  const status = getOfferStatus(offer);
  const isExpired = status === "expired";
  const isScheduled = status === "scheduled";

  // Filter applicable brownies
  const applicableProducts = offer.appliesToAll
    ? allProducts.filter((p) => p.active !== false)
    : allProducts.filter(
        (p) =>
          p.active !== false &&
          offer.applicableProductIds &&
          offer.applicableProductIds.includes(p.id)
      );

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
    <div className="bg-cream-50 min-h-screen py-10 sm:py-16">
      <JsonLd schema={breadcrumbSchema} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-cocoa-700">
          <Link
            href="/"
            className="hover:text-cocoa-950 transition-colors"
          >
            Home
          </Link>
          <span>/</span>
          <Link
            href="/brownies"
            className="hover:text-cocoa-950 transition-colors"
          >
            Brownies
          </Link>
          <span>/</span>
          <span className="text-cocoa-950 font-medium truncate max-w-xs">
            {offer.title}
          </span>
        </div>

        {/* Expired Offer UX */}
        {isExpired ? (
          <div className="bg-parchment-light rounded-3xl border-2 border-cocoa-900/15 p-8 sm:p-14 text-center max-w-2xl mx-auto space-y-6 shadow-soft">
            <RibbonBow className="w-12 h-6 text-cocoa-900/60 mx-auto" />

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5" />
              <span>Promotion Concluded</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl sm:text-4xl text-cocoa-950 font-normal">
                This offer has ended
              </h1>
              <p className="text-cocoa-800/80 text-sm sm:text-base leading-relaxed">
                The <strong className="font-semibold text-cocoa-950">{offer.title}</strong> promotional offer is no longer active, but our freshly baked artisanal brownies are always available made-to-order.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/brownies"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft"
              >
                <span>View Brownies</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/customize"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-900 bg-cream-50 hover:bg-cream-100 border border-cocoa-900/15 transition-all"
              >
                <span>Design Custom Brownie</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Active / Scheduled Offer Experience */
          <div className="space-y-12">
            {/* Offer Hero Showcase */}
            <div className="bg-parchment-light rounded-3xl border-2 border-cocoa-900/15 overflow-hidden shadow-elevated grid grid-cols-1 lg:grid-cols-12 items-center">
              {/* Optional Hero Image */}
              {offer.bannerImage && (
                <div className="lg:col-span-6 relative h-64 sm:h-80 lg:h-full min-h-[360px] bg-cream-200">
                  <BoutiqueImage
                    src={offer.bannerImage}
                    alt={offer.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/40 via-transparent to-transparent" />
                </div>
              )}

              {/* Offer Narrative */}
              <div
                className={`${
                  offer.bannerImage ? "lg:col-span-6" : "lg:col-span-12 max-w-3xl mx-auto text-center"
                } p-8 sm:p-12 space-y-6`}
              >
                <div className={`flex flex-wrap items-center gap-2 ${!offer.bannerImage ? "justify-center" : ""}`}>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-200 text-cocoa-950 text-xs font-bold uppercase tracking-wider shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5 text-blush-700" />
                    <span>{discountLabel}</span>
                  </span>

                  {offer.featured && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
                      Featured Offer
                    </span>
                  )}

                  {isScheduled && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-900 bg-blue-100 px-3 py-1 rounded-full">
                      Starting Soon
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-cocoa-950 font-normal leading-tight">
                    {offer.title}
                  </h1>

                  {offer.shortDescription && (
                    <p className="font-serif italic text-base sm:text-lg text-cocoa-800">
                      &ldquo;{offer.shortDescription}&rdquo;
                    </p>
                  )}
                </div>

                <p className="text-cocoa-800/85 text-sm sm:text-base leading-relaxed">
                  {offer.description}
                </p>

                {/* Validity Details */}
                {(offer.startAt || offer.endAt) && (
                  <div className="inline-flex items-center gap-2 text-xs text-cocoa-700 bg-cream-100/80 px-3.5 py-1.5 rounded-full border border-cocoa-900/10">
                    <Calendar className="w-3.5 h-3.5 text-cocoa-600" />
                    <span>
                      {offer.startAt && offer.endAt
                        ? `Valid from ${new Date(offer.startAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })} to ${new Date(offer.endAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}`
                        : offer.endAt
                        ? `Valid until ${new Date(offer.endAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}`
                        : `Starts on ${new Date(offer.startAt!).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}`}
                    </span>
                  </div>
                )}

                {/* WhatsApp Action */}
                <div className={`pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 ${!offer.bannerImage ? "justify-center" : ""}`}>
                  <WhatsAppOfferButton
                    offerName={offer.title}
                    offerDescription={offer.shortDescription || offer.description}
                    size="lg"
                    variant="primary"
                    sourcePage="offer_detail_page"
                  >
                    Enquire on WhatsApp About This Offer
                  </WhatsAppOfferButton>

                  <Link
                    href="/brownies"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:bg-cream-100 border border-cocoa-900/15 transition-all"
                  >
                    <span>Browse Catalogue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Applicable Brownies Grid */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-cocoa-900/10 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cocoa-700">
                    Qualifying Creations
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal mt-0.5">
                    {offer.appliesToAll
                      ? "Applies to Our Entire Catalogue"
                      : "Brownies Included in This Offer"}
                  </h2>
                </div>
                <p className="text-xs text-cocoa-700/80">
                  {applicableProducts.length}{" "}
                  {applicableProducts.length === 1 ? "brownie" : "brownies"} available
                </p>
              </div>

              {applicableProducts.length === 0 ? (
                <div className="p-8 text-center bg-cream-100 rounded-2xl border border-cocoa-900/10">
                  <p className="text-sm text-cocoa-700">
                    No specific brownies listed. Please enquire on WhatsApp to apply this offer to your order.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {applicableProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      hasOffer={true}
                      offerBadge={discountLabel}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Back Link */}
        <div className="pt-6 border-t border-cocoa-900/10 flex items-center justify-between">
          <Link
            href="/brownies"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Brownie Catalogue</span>
          </Link>

          <Link
            href="/customize"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cocoa-900 hover:text-cocoa-700 transition-colors"
          >
            <span>Custom Brownie Builder &rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
