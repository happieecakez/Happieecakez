import { Metadata } from "next";
import { LiveBrownieCustomizer } from "@/components/customize/LiveBrownieCustomizer";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: settings.customizeTitle || `Enquire for a Custom Brownie | ${brand}`,
      description:
        settings.customizeDescription ||
        "Have a unique idea? Tell us what you're looking for, and we'll create a brownie just for you.",
      path: "/customize",
    },
    settings
  );
}

export default async function CustomizePage() {
  const settings = await getSiteSettings();

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Brownies", url: "/brownies" },
      { name: "Enquire for a Custom Brownie", url: "/customize" },
    ],
    settings.canonicalBaseUrl
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden py-10 sm:py-14 lg:py-16"
      style={{
        backgroundColor: "#FFF8F2",
        backgroundImage:
          "radial-gradient(ellipse at 18% 18%, rgba(251, 228, 210, 0.75) 0%, transparent 55%), radial-gradient(ellipse at 85% 28%, rgba(249, 222, 202, 0.7) 0%, transparent 52%), linear-gradient(180deg, #FFF8F2 0%, #FDF2E9 100%)",
      }}
    >
      <JsonLd schema={breadcrumbSchema} />

      {/* Upper-Left Fine Botanical Line Art */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 200"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 -left-2 lg:left-8 w-28 lg:w-48 h-auto text-[#9A6B52]/40"
      >
        {/* Main stem */}
        <path
          d="M16 0C36 42 74 96 140 165"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Left leaf */}
        <path
          d="M44 48C22 68 18 106 36 138C60 118 68 82 44 48Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M43 52C38 80 36 106 36 136M40 76L29 88M39 98L28 110"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        {/* Upper-right leaf */}
        <path
          d="M78 82C112 64 150 74 178 102C146 122 108 114 78 82Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M82 84C112 90 142 96 174 102M112 89L126 78M136 94L150 84"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        {/* Lower leaf */}
        <path
          d="M108 128C94 154 102 180 124 196C140 174 134 146 108 128Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M110 132C115 154 119 174 124 194"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
      </svg>

      {/* Upper-Right Delicate Flowing Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 220"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 right-0 w-72 lg:w-96 h-auto opacity-65"
      >
        <path
          d="M80 0C140 62 210 145 300 135C360 128 395 108 420 96V0H80Z"
          fill="#F5DFCD"
          fillOpacity="0.45"
        />
        <path
          d="M65 0C132 72 208 164 306 150C366 141 398 120 420 108"
          stroke="#DFBFA7"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-Left Faint Flowing Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 180"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 w-64 sm:w-80 lg:w-[440px] h-auto opacity-70"
      >
        <path
          d="M0 110C95 96 185 152 295 142C368 135 425 148 480 180H0V110Z"
          fill="#F5DFCD"
          fillOpacity="0.5"
        />
        <path
          d="M0 106C98 92 188 148 298 138C370 131 428 145 480 176"
          stroke="#DFBFA7"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-Right Soft Flowing Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 380 260"
        fill="none"
        className="pointer-events-none hidden sm:block absolute bottom-0 right-0 w-56 md:w-72 lg:w-88 h-auto opacity-70"
      >
        <path
          d="M120 260C165 188 232 142 308 118C340 108 362 88 380 65V260H120Z"
          fill="#F5DFCD"
          fillOpacity="0.5"
        />
        <path
          d="M114 260C160 184 228 136 306 112C338 102 362 82 380 58"
          stroke="#DFBFA7"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-12">
        {/* Centered Hero Header */}
        <header className="relative z-10 text-center max-w-2xl mx-auto space-y-2.5">
          <p className="font-script text-[28px] sm:text-[34px] text-[#B95C44] leading-none">
            Made Just for You
          </p>

          <div className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-cocoa-700">
            <span aria-hidden="true" className="text-cocoa-400">✦</span>
            <span>Bespoke Brownie Atelier</span>
            <span aria-hidden="true" className="text-cocoa-400">✦</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-cocoa-950 leading-tight">
            Enquire for a Custom{" "}
            <span className="whitespace-nowrap inline-flex items-center gap-2">
              <span>Brownie</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 36 32"
                fill="none"
                className="w-7 h-7 sm:w-8 sm:h-8 text-[#B95C44] shrink-0"
              >
                <path
                  d="M18 28.5C18 28.5 5 20.4 5 11.8C5 7.4 8.5 4.2 12.6 4.2C15.1 4.2 17.1 5.6 18 7.5C18.9 5.6 20.9 4.2 23.4 4.2C27.5 4.2 31 7.4 31 11.8C31 20.4 18 28.5 18 28.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </h1>

          <p className="font-sans text-sm sm:text-base text-cocoa-800/85 leading-relaxed max-w-lg mx-auto">
            Have a unique idea? Tell us what you&apos;re looking for, and we&apos;ll create a brownie just for you.
          </p>
        </header>

        {/* Two-Column Content: Left Brownie Photo | Right Enquiry Form */}
        <LiveBrownieCustomizer />
      </div>
    </div>
  );
}
