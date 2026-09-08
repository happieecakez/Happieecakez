import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { generatePageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { ChevronRight, Home } from "lucide-react";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brand = settings.brandName || "Happiee-Cakez";

  return generatePageMetadata(
    {
      title: settings.aboutTitle || `About ${brand} | Handmade Brownies`,
      description:
        settings.aboutDescription ||
        "A boutique kitchen born out of a genuine devotion to pure chocolate, dense fudgy textures, and making special occasions truly sweet.",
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
    <div className="py-12 md:py-20 bg-parchment-light min-h-screen">
      <JsonLd schema={breadcrumbSchema} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="text-xs text-cocoa-700/80 mb-8">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-cocoa-950 flex items-center gap-1">
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-cocoa-400" />
            </li>
            <li className="font-semibold text-cocoa-950" aria-current="page">
              About Us
            </li>
          </ol>
        </nav>

        {/* Header */}
        <SectionHeading
          eyebrow="Our Story & Craft"
          title="Handcrafted with Heart, Baked for Happiness"
          description="A boutique kitchen born out of a genuine devotion to pure chocolate, dense fudgy textures, and making special occasions truly sweet."
          align="center"
        />

        {/* Story Content & Menu Poster */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-cocoa-800/85 text-base sm:text-lg leading-relaxed">
            <h3 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
              &ldquo;{settings.tagline || "YOUR DAILY DOSE OF HAPPINESS"}&rdquo;
            </h3>

            <p>
              Happiee-Cakez was created around a simple belief: a brownie shouldn&apos;t just be cake in disguise. It should be rich, dense, unmistakably chocolatey, and possess that paper-thin crackly top that separates an ordinary bake from an unforgettable one.
            </p>

            <p>
              We bake in intimate, small batches. Every batch begins with pure couverture chocolate, quality butter, and hand-selected ingredients like roasted nuts, pure Lotus Biscoff, and artisanal salted caramel. We never cut corners with artificial stabilizers or pre-mixed powders.
            </p>

            <p>
              From individual weekend cravings to custom letter brownies celebrating major milestones, our creations are designed to bring a genuine smile to your day.
            </p>

            <OrnamentalDivider className="justify-start my-4" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-cream-100 p-4 rounded-xl border border-cocoa-900/10">
                <span className="block font-serif text-lg font-semibold text-cocoa-950">Pure Couverture</span>
                <span className="text-xs text-cocoa-700/80">Real cocoa butter for authentic melt-in-the-mouth texture</span>
              </div>
              <div className="bg-cream-100 p-4 rounded-xl border border-cocoa-900/10">
                <span className="block font-serif text-lg font-semibold text-cocoa-950">Baked to Order</span>
                <span className="text-xs text-cocoa-700/80">Never mass-stored or kept on supermarket shelves</span>
              </div>
              <div className="bg-cream-100 p-4 rounded-xl border border-cocoa-900/10">
                <span className="block font-serif text-lg font-semibold text-cocoa-950">Eggless Options</span>
                <span className="text-xs text-cocoa-700/80">Equal fudginess crafted specially without eggs</span>
              </div>
            </div>

            <div className="pt-4">
              <WhatsAppButton size="md">
                Chat with Happiee-Cakez
              </WhatsAppButton>
            </div>
          </div>

          {/* Authentic Shop Poster Graphic */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm rounded-2xl overflow-hidden shadow-elevated border-4 border-cream-100 rotate-1 hover:rotate-0 transition-transform duration-500">
              <Image
                src="/images/shop-poster.jpeg"
                alt="Happiee-Cakez authentic handmade brownie menu and brand poster"
                width={600}
                height={900}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
