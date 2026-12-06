import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { Offer } from "@/types/offer";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { WhatsAppOfferButton } from "@/components/whatsapp";
import { ProductCard } from "@/components/products/ProductCard";
import BoutiqueImage from "@/components/ui/BoutiqueImage";
import { NotFoundPage } from "./NotFoundPage";
import { Sparkles, Calendar, ArrowLeft } from "lucide-react";

export const OfferDetailPage: React.FC = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const { data } = useAppData();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fromBootstrap = data?.activeOffers.find((o) => o.slug === slug);
    if (fromBootstrap) {
      setOffer(fromBootstrap);
      setLoading(false);
      return;
    }

    fetch(`/api/offers/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        setOffer(json?.offer || json || null);
      })
      .catch(() => {
        if (active) setOffer(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, data?.activeOffers]);

  if (!loading && !offer) {
    return <NotFoundPage />;
  }

  if (!offer) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FBF9F5] text-cocoa-800 font-serif">
        Loading offer...
      </div>
    );
  }

  const products = data?.products || [];
  const settings = data?.settings;
  const applicableProducts = offer.appliesToAll
    ? products.filter((p) => p.active !== false)
    : products.filter(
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
      : "Special Offer";

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Offers", url: "/offers" },
      { name: offer.title, url: `/offers/${offer.slug}` },
    ],
    settings?.canonicalBaseUrl
  );

  return (
    <div className="bg-[#FBF9F5] min-h-screen py-10 md:py-16">
      <SeoHead
        title={offer.seoTitle || `${offer.title} | ${settings?.brandName || "Happiee-Cakez"}`}
        description={offer.seoDescription || offer.shortDescription || offer.description}
        path={`/offers/${offer.slug}`}
        canonicalBaseUrl={settings?.canonicalBaseUrl}
        ogImage={offer.bannerImage || undefined}
        noindex={offer.noindex}
      />
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <Link
          to="/offers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa-700 hover:text-cocoa-950"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Offers</span>
        </Link>

        <div className="bg-[#FFFDF9] rounded-3xl border border-[#E9DED4] shadow-soft overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 relative aspect-[4/3] md:aspect-auto min-h-[260px] bg-cream-100">
            <BoutiqueImage
              src={offer.bannerImage || "/customizer/previews/brownie-box-gourmet.jpg"}
              alt={offer.title}
              fill
              priority
              containerClassName="w-full h-full"
            />
          </div>
          <div className="md:col-span-7 p-6 sm:p-10 space-y-5 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#8B452C] text-white text-[11px] font-semibold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>{discountLabel}</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-cocoa-950">
              {offer.title}
            </h1>
            <p className="text-sm sm:text-base text-cocoa-800/85 leading-relaxed">
              {offer.description}
            </p>
            {offer.endAt && (
              <div className="inline-flex items-center gap-2 text-xs text-cocoa-700">
                <Calendar className="w-4 h-4" />
                <span>
                  Valid until{" "}
                  {new Date(offer.endAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
            <div className="pt-2">
              <WhatsAppOfferButton
                offerName={offer.title}
                offerDescription={offer.shortDescription || offer.description}
                size="lg"
                variant="primary"
                sourcePage="offer_detail"
              >
                Claim Offer on WhatsApp
              </WhatsAppOfferButton>
            </div>
          </div>
        </div>

        {applicableProducts.length > 0 && (
          <section className="space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-cocoa-950">
              Eligible Brownies
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {applicableProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
