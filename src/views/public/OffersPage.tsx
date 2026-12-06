import React from "react";
import { Link } from "react-router-dom";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { Sparkles, Calendar, ArrowRight } from "lucide-react";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { WhatsAppOfferButton } from "@/components/whatsapp";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

export const OffersPage: React.FC = () => {
  const { data } = useAppData();
  const offers = data?.activeOffers || [];
  const settings = data?.settings;
  const brand = settings?.brandName || "Happiee-Cakez";

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Offers", url: "/offers" },
    ],
    settings?.canonicalBaseUrl
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden py-12 sm:py-16 lg:py-20"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 10% 15%, rgba(246, 221, 200, 0.72) 0%, transparent 48%), radial-gradient(ellipse at 90% 85%, rgba(246, 221, 200, 0.72) 0%, transparent 50%), radial-gradient(rgba(139, 69, 44, 0.06) 0.75px, transparent 0.75px), linear-gradient(180deg, #FFF8F1 0%, #FFFDF9 50%, #FFF5EC 100%)",
        backgroundSize: "100% 100%, 100% 100%, 24px 24px, 100% 100%",
      }}
    >
      <SeoHead
        title={`Offers & Combos | ${brand}`}
        description="Discover exclusive seasonal discounts, assorted brownie bundle promotions, and celebration specials baked fresh by Happiee-Cakez."
        path="/offers"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
      />
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-12 relative z-10">
        <header className="text-center max-w-2xl mx-auto space-y-2.5">
          <div className="inline-flex items-center justify-center gap-2.5 text-[#8B452C]">
            <span aria-hidden="true" className="text-xs opacity-70">✦</span>
            <span className="font-script text-[28px] sm:text-[34px] leading-none">
              Sweet Little Deals
            </span>
            <span aria-hidden="true" className="text-xs opacity-70">✦</span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <span aria-hidden="true" className="w-8 h-[1px] bg-[#8B452C]/35" />
            <span className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#321B15]/80">
              Special Deals
            </span>
            <span aria-hidden="true" className="w-8 h-[1px] bg-[#8B452C]/35" />
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-[#321B15] font-semibold tracking-tight leading-tight">
            Offers &amp; Combos
          </h1>

          <p className="font-sans text-[#321B15]/80 text-sm sm:text-base leading-relaxed">
            Sweet deals on your favourite brownies.
          </p>
        </header>

        {offers.length === 0 ? (
          <div className="bg-[#FFFDF9] rounded-3xl p-8 sm:p-12 text-center max-w-lg mx-auto border border-[#F6DDC8]/90 shadow-elevated space-y-4">
            <RibbonBow className="w-11 h-6 text-[#C9936E] mx-auto" />
            <h2 className="font-serif text-2xl sm:text-[26px] text-[#321B15] font-medium">
              No Active Promotions Right Now
            </h2>
            <p className="font-sans text-[#321B15]/75 text-sm leading-relaxed">
              We bake everything fresh to order. Check back soon for holiday specials, or enquire directly via WhatsApp for custom bulk or event pricing!
            </p>
            <div className="pt-2">
              <Link
                to="/brownies"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs font-sans font-semibold uppercase tracking-wider text-[#FFFDF9] bg-[#3A190F] hover:bg-[#2A110A] transition-all shadow-soft"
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
                  : "Limited Time";

              const cardImage =
                offer.bannerImage && !offer.bannerImage.includes("unsplash.com")
                  ? offer.bannerImage
                  : "/customizer/previews/brownie-box-gourmet.jpg";

              return (
                <div
                  key={offer.id}
                  className="bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8]/90 shadow-soft overflow-hidden flex flex-col justify-between hover:shadow-elevated transition-all duration-300"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-cream-100 overflow-hidden">
                      <BoutiqueImage
                        src={cardImage}
                        alt={offer.title}
                        fill
                        containerClassName="w-full h-full"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#8B452C] text-white text-[11px] font-semibold uppercase tracking-wider shadow-xs">
                        <Sparkles className="w-3 h-3" />
                        <span>{discountLabel}</span>
                      </span>
                    </div>

                    <div className="p-6 space-y-2.5">
                      <h2 className="font-serif text-xl sm:text-2xl text-[#321B15] font-medium">
                        <Link to={`/offers/${offer.slug}`} className="hover:text-[#8B452C] transition-colors">
                          {offer.title}
                        </Link>
                      </h2>
                      <p className="font-sans text-[#321B15]/80 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                        {offer.shortDescription || offer.description}
                      </p>

                      {(offer.startAt || offer.endAt) && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-[#321B15]/80 bg-[#FFF3E8] px-2.5 py-1 rounded-full border border-[#F6DDC8]">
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
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#F6DDC8]/60 flex items-center justify-between gap-3">
                    <WhatsAppOfferButton
                      offerName={offer.title}
                      offerDescription={offer.shortDescription || offer.description}
                      size="sm"
                      variant="secondary"
                      sourcePage="offers_page"
                    >
                      Enquire Now
                    </WhatsAppOfferButton>

                    <Link
                      to={`/offers/${offer.slug}`}
                      className="font-sans text-xs font-semibold text-[#321B15] hover:text-[#8B452C] transition-colors inline-flex items-center gap-1"
                    >
                      <span>Details</span>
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
};
