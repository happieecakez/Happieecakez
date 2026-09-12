import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LiveBrownieCustomizer } from "@/components/customize/LiveBrownieCustomizer";
import {
  getCustomizationStyles,
  getCustomizationFlavours,
  getCustomizationToppings,
  getWeightOptions,
  getCustomizationAddOns,
  getOccasions,
} from "@/lib/data/customization";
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
      title: settings.customizeTitle || `Customize Your Brownie | ${brand}`,
      description:
        settings.customizeDescription ||
        "Make it personal. Choose your style, flavour and little details, then tell us what you have in mind. Handcrafted letter, number, and custom celebration brownies.",
      path: "/customize",
    },
    settings
  );
}

export default async function CustomizePage() {
  const [styles, flavours, toppings, weights, addOns, occasions, settings] =
    await Promise.all([
      getCustomizationStyles(),
      getCustomizationFlavours(),
      getCustomizationToppings(),
      getWeightOptions(),
      getCustomizationAddOns(),
      getOccasions(),
      getSiteSettings(),
    ]);

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Brownies", url: "/brownies" },
      { name: "Customize Your Brownie", url: "/customize" },
    ],
    settings.canonicalBaseUrl
  );

  return (
    <div className="py-10 md:py-16 bg-parchment-light min-h-screen">
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Header */}
        <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs text-cocoa-700/80">
          <Link href="/" className="hover:text-cocoa-950 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <Link href="/brownies" className="hover:text-cocoa-950 transition-colors">
            Brownies
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <span className="font-semibold text-cocoa-950">
            Create Your Brownie
          </span>
        </nav>

        {/* Page Editorial Header */}
        <SectionHeading
          eyebrow="Bespoke Brownie Atelier"
          title="Create Your Brownie"
          description="Make it personal. Choose your style, flavour and little details, then tell us what you have in mind."
          align="center"
        />

        {/* Live Single-Page Brownie Customizer */}
        <LiveBrownieCustomizer
          initialStyles={styles}
          initialFlavours={flavours}
          initialToppings={toppings}
          initialWeights={weights}
          initialAddOns={addOns}
          initialOccasions={occasions}
        />
      </div>
    </div>
  );
}
