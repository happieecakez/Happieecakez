import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveOffers } from "@/lib/data/adminStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { Sparkles, Calendar, ArrowRight } from "lucide-react";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { WhatsAppOfferButton } from "@/components/whatsapp";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: `Offers & Combos | ${brand}`,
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
    <div
      className="relative min-h-screen overflow-hidden py-12 sm:py-16 lg:py-20"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 10% 15%, rgba(246, 221, 200, 0.72) 0%, transparent 48%), radial-gradient(ellipse at 90% 85%, rgba(246, 221, 200, 0.72) 0%, transparent 50%), radial-gradient(rgba(139, 69, 44, 0.06) 0.75px, transparent 0.75px), linear-gradient(180deg, #FFF8F1 0%, #FFFDF9 50%, #FFF5EC 100%)",
        backgroundSize: "100% 100%, 100% 100%, 24px 24px, 100% 100%",
      }}
    >
      <JsonLd schema={breadcrumbSchema} />

      {/* Upper-Left Fine Cocoa-Leaf Botanical Illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 200"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 left-0 w-36 lg:w-52 h-auto text-[#8B452C]/40"
      >
        <path
          d="M10 10C48 34 94 72 156 134"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M38 30C18 60 20 98 44 124C60 94 58 58 38 30Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M40 34C40 64 42 94 44 120M40 62L29 76M41 84L31 96"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M72 52C102 32 138 34 168 58C138 78 102 76 72 52Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M76 53C106 53 136 55 164 58M104 52L118 42M128 53L142 44"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M104 82C88 110 96 142 120 160C136 134 130 104 104 82Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="192" cy="48" r="1.4" fill="currentColor" fillOpacity="0.45" />
        <circle cx="206" cy="60" r="1.1" fill="currentColor" fillOpacity="0.35" />
        <circle cx="184" cy="66" r="1" fill="currentColor" fillOpacity="0.4" />
      </svg>

      {/* Upper-Right Subtle Peach Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 200"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 right-0 w-72 lg:w-96 h-auto opacity-80"
      >
        <path
          d="M80 0C148 58 228 96 318 82C372 74 402 90 420 118V0H80Z"
          fill="#F6DDC8"
          fillOpacity="0.5"
        />
        <path
          d="M62 0C136 68 222 112 320 96C374 88 404 104 420 130"
          stroke="#E4BE9F"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-Left Soft Flowing Peach Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 160"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 w-64 sm:w-80 lg:w-[440px] h-auto opacity-80"
      >
        <path
          d="M0 78C96 64 192 122 302 112C374 106 430 124 480 160H0V78Z"
          fill="#F6DDC8"
          fillOpacity="0.5"
        />
        <path
          d="M0 108C108 92 216 144 334 134C400 128 446 142 480 160H0V108Z"
          fill="#F1CFB3"
          fillOpacity="0.35"
        />
        <circle cx="122" cy="54" r="1.4" fill="#8B452C" fillOpacity="0.25" />
        <circle cx="136" cy="46" r="1.1" fill="#8B452C" fillOpacity="0.2" />
        <circle cx="144" cy="60" r="1" fill="#8B452C" fillOpacity="0.2" />
      </svg>

      {/* Lower-Right Delicate Botanical Illustration + Soft Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 220"
        fill="none"
        className="pointer-events-none hidden sm:block absolute bottom-0 right-0 w-44 md:w-56 lg:w-64 h-auto text-[#8B452C]/40"
      >
        <path
          d="M64 220C118 178 190 156 260 118V220H64Z"
          fill="#F6DDC8"
          fillOpacity="0.45"
        />
        <path
          d="M236 196C194 152 154 108 114 46"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M194 146C224 130 244 98 236 66C206 82 186 114 194 146Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M196 142C210 118 223 94 234 70"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M162 110C128 104 98 120 82 146C114 152 144 136 162 110Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="204" cy="42" r="1.4" fill="currentColor" fillOpacity="0.35" />
        <circle cx="218" cy="52" r="1.1" fill="currentColor" fillOpacity="0.28" />
        <circle cx="192" cy="56" r="1" fill="currentColor" fillOpacity="0.3" />
      </svg>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-12 relative z-10">
        {/* Centered Hero Section */}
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

        {/* Dynamic Promotions / Empty State */}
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
                href="/brownies"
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
                        <Link href={`/offers/${offer.slug}`} className="hover:text-[#8B452C] transition-colors">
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
                      href={`/offers/${offer.slug}`}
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
}
