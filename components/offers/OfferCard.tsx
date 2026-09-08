"use client";

import React from "react";
import Link from "next/link";
import { Offer } from "@/types/offer";
import { Sparkles, ArrowRight, Calendar, Tag } from "lucide-react";
import { WhatsAppOfferButton } from "@/components/whatsapp";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface OfferCardProps {
  offer: Offer;
  compact?: boolean;
}

export default function OfferCard({ offer, compact = false }: OfferCardProps) {
  const discountLabel =
    offer.discountType === "percentage" && offer.discountValue
      ? `${offer.discountValue}% OFF`
      : offer.discountType === "fixed" && offer.discountValue
      ? `₹${offer.discountValue} OFF`
      : offer.offerType === "combo"
      ? "Combo Offer"
      : offer.offerType === "special_price"
      ? "Special Price"
      : "Bakery Special";

  return (
    <div className="bg-cream-50 rounded-2xl border border-cocoa-900/15 overflow-hidden shadow-soft hover:shadow-boutique transition-all duration-300 flex flex-col justify-between group">
      {offer.bannerImage && !compact && (
        <div className="relative h-44 sm:h-48 overflow-hidden bg-cream-200">
          <BoutiqueImage
            src={offer.bannerImage}
            alt={offer.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/60 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-50/95 backdrop-blur-xs text-cocoa-950 text-xs font-bold uppercase tracking-wider shadow-xs">
              <Sparkles className="w-3 h-3 text-blush-700" />
              <span>{discountLabel}</span>
            </span>
          </div>
        </div>
      )}

      <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {(!offer.bannerImage || compact) && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blush-100 text-cocoa-950 text-[11px] font-bold uppercase tracking-wider">
                <Tag className="w-3 h-3 text-blush-700" />
                <span>{discountLabel}</span>
              </span>
              {offer.featured && (
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                  Featured
                </span>
              )}
            </div>
          )}

          <h3 className="font-serif text-xl sm:text-2xl text-cocoa-950 font-normal leading-snug group-hover:text-cocoa-700 transition-colors">
            <Link href={`/offers/${offer.slug}`}>{offer.title}</Link>
          </h3>

          <p className="text-xs sm:text-sm text-cocoa-800/80 leading-relaxed line-clamp-3">
            {offer.shortDescription || offer.description}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] text-cocoa-700/70">
            {offer.appliesToAll ? (
              <span className="inline-flex items-center gap-1">
                ✓ Applies to all brownies
              </span>
            ) : offer.applicableProductIds && offer.applicableProductIds.length > 0 ? (
              <span className="inline-flex items-center gap-1">
                ✓ {offer.applicableProductIds.length} select brownies
              </span>
            ) : null}

            {offer.endAt && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>
                  Valid till{" "}
                  {new Date(offer.endAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-cocoa-900/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <Link
            href={`/offers/${offer.slug}`}
            className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-cocoa-900 hover:text-cocoa-700 px-3 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 transition-colors"
          >
            <span>View Offer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <WhatsAppOfferButton
            offerName={offer.title}
            offerDescription={offer.shortDescription || offer.description}
            size="sm"
            variant="primary"
            sourcePage="offer_card"
          >
            Enquire
          </WhatsAppOfferButton>
        </div>
      </div>
    </div>
  );
}
