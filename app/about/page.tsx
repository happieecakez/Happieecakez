import React from "react";
import type { Metadata } from "next";
import { Award, Flame, Heart } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: settings.aboutTitle || `About ${brand} | Handmade Brownies`,
      description:
        settings.aboutDescription ||
        "A homegrown bakery brand born from a simple love for brownies. We believe in baking treats that bring happiness, one bite at a time.",
      path: "/about",
    },
    settings
  );
}

export default async function AboutPage() {
  const settings = await getSiteSettings();

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "About", url: "/about" },
    ],
    settings.canonicalBaseUrl
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden py-12 sm:py-16 lg:py-20"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 12% 16%, rgba(244, 217, 196, 0.55) 0%, transparent 48%), radial-gradient(ellipse at 88% 82%, rgba(244, 217, 196, 0.55) 0%, transparent 50%), radial-gradient(rgba(185, 120, 88, 0.08) 0.75px, transparent 0.75px), linear-gradient(180deg, #FFF8F1 0%, #FFF3E8 100%)",
        backgroundSize: "100% 100%, 100% 100%, 24px 24px, 100% 100%",
      }}
    >
      <JsonLd schema={breadcrumbSchema} />

      {/* Upper-Left Fine Cocoa-Leaf Botanical Illustration */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 210"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 left-0 w-36 lg:w-52 h-auto text-[#B97858]/45"
      >
        <path
          d="M12 18C52 38 102 74 166 138"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M42 36C22 66 24 106 50 132C66 102 64 66 42 36Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M44 40C44 70 46 100 50 128M44 68L33 82M45 92L35 104"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M78 58C108 36 146 38 176 62C146 84 108 82 78 58Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M82 59C112 59 142 60 172 62M112 58L126 47M136 59L150 49"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M112 88C96 116 104 148 128 168C144 142 138 110 112 88Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M114 92C119 118 123 142 128 164"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <circle cx="195" cy="36" r="1.5" fill="currentColor" fillOpacity="0.5" />
        <circle cx="212" cy="48" r="1.2" fill="currentColor" fillOpacity="0.4" />
        <circle cx="188" cy="54" r="1" fill="currentColor" fillOpacity="0.45" />
      </svg>

      {/* Top-Right Gentle Abstract Peach Wave Curve */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 180"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 right-0 w-72 lg:w-96 h-auto opacity-75"
      >
        <path
          d="M70 0C140 54 220 96 312 84C366 77 398 92 420 116V0H70Z"
          fill="#F4D9C4"
          fillOpacity="0.45"
        />
        <path
          d="M52 0C128 64 214 112 314 98C370 90 400 106 420 128"
          stroke="#DFB89C"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-Left Soft Peach Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 150"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 w-64 sm:w-80 lg:w-[420px] h-auto opacity-75"
      >
        <path
          d="M0 78C92 66 184 118 292 110C362 104 416 122 460 150H0V78Z"
          fill="#F4D9C4"
          fillOpacity="0.45"
        />
        <path
          d="M0 74C94 62 186 114 294 106C364 100 418 118 460 146"
          stroke="#DFB89C"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Lower-Right Subtle Cocoa-Leaf Botanical Illustration + Soft Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 220"
        fill="none"
        className="pointer-events-none hidden sm:block absolute bottom-0 right-0 w-44 md:w-56 lg:w-64 h-auto text-[#B97858]/45"
      >
        <path
          d="M60 220C115 178 188 158 260 120V220H60Z"
          fill="#F4D9C4"
          fillOpacity="0.4"
        />
        <path
          d="M238 198C196 154 156 108 116 44"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M196 146C226 130 246 98 238 66C208 82 188 114 196 146Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M198 142C212 118 225 94 236 70"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M164 110C130 104 98 120 82 148C114 154 146 138 164 110Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M160 112C136 124 110 136 86 146"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
      </svg>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-14">
        {/* Centered Story Hero Header */}
        <header className="relative z-10 text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center justify-center gap-2.5 text-[#9B593E]">
            <span aria-hidden="true" className="text-xs opacity-70">✦</span>
            <span className="font-script text-[28px] sm:text-[34px] leading-none">
              Our Story
            </span>
            <span aria-hidden="true" className="text-xs opacity-70">✦</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] text-[#321B15] font-semibold tracking-tight leading-tight">
            The Happiee-Cakez{" "}
            <span className="whitespace-nowrap inline-flex items-center gap-2">
              <span className="italic text-[#9B593E]">Story</span>
              <Heart className="inline-block w-6 h-6 sm:w-7 sm:h-7 text-[#9B593E]" />
            </span>
          </h1>

          {/* Supporting Accent with Thin Horizontal Dividers */}
          <div className="flex items-center justify-center gap-3 pt-1">
            <span aria-hidden="true" className="hidden sm:block w-12 h-[1px] bg-[#B97858]/40" />
            <p className="font-sans text-sm sm:text-base text-[#321B15]/80">
              Baking happiness, one bite at a time.
            </p>
            <span aria-hidden="true" className="hidden sm:block w-12 h-[1px] bg-[#B97858]/40" />
          </div>
        </header>

        {/* Balanced Two-Column Content: Left Brownie Photo | Right Story & Brand Values */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-12 items-center">
          {/* Left Column: Brownie Photography */}
          <div className="md:col-span-6">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-boutique border border-[#B97858]/15 bg-cream-100">
              <BoutiqueImage
                src="/customizer/previews/classic-fudge-drizzle.jpg"
                alt="Happiee-Cakez handcrafted fudgy brownie with glossy chocolate drizzle"
                fill
                priority
                containerClassName="w-full h-full"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right Column: Story Copy + Three Brand Values */}
          <div className="md:col-span-6 space-y-6">
            <div className="space-y-4 font-sans text-[#321B15]/90 text-sm sm:text-base leading-relaxed">
              <p>
                A homegrown bakery brand born from a simple love for brownies. We believe in baking treats that bring happiness, one bite at a time.
              </p>
              <p>
                Every batch begins with pure couverture chocolate, quality butter, and hand-selected ingredients like roasted nuts, Lotus Biscoff, and artisanal salted caramel — baked fresh to order with small-batch care.
              </p>
            </div>

            {/* Three Brand Values: Quality, Freshness, Happiness */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-4 border-t border-[#B97858]/20">
              <div className="flex flex-col items-center text-center gap-1.5">
                <div className="w-11 h-11 rounded-full border border-[#B97858]/35 bg-[#FFF8F1] flex items-center justify-center text-[#321B15] shadow-xs">
                  <Award className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span className="font-serif text-sm sm:text-base font-semibold text-[#321B15]">
                  Quality
                </span>
                <span className="font-sans text-[11px] sm:text-xs text-[#321B15]/75 leading-snug">
                  Premium ingredients
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5">
                <div className="w-11 h-11 rounded-full border border-[#B97858]/35 bg-[#FFF8F1] flex items-center justify-center text-[#321B15] shadow-xs">
                  <Flame className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span className="font-serif text-sm sm:text-base font-semibold text-[#321B15]">
                  Freshness
                </span>
                <span className="font-sans text-[11px] sm:text-xs text-[#321B15]/75 leading-snug">
                  Baked to order
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5">
                <div className="w-11 h-11 rounded-full border border-[#B97858]/35 bg-[#FFF8F1] flex items-center justify-center text-[#321B15] shadow-xs">
                  <Heart className="w-5 h-5 stroke-[1.75]" />
                </div>
                <span className="font-serif text-sm sm:text-base font-semibold text-[#321B15]">
                  Happiness
                </span>
                <span className="font-sans text-[11px] sm:text-xs text-[#321B15]/75 leading-snug">
                  For every occasion
                </span>
              </div>
            </div>

            <div className="pt-1 flex justify-center md:justify-start">
              <WhatsAppButton size="md" variant="secondary">
                Chat with Happiee-Cakez
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
