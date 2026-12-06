import React from "react";
import type { Metadata } from "next";
import { getHomepageData } from "@/lib/data/homepageStore";
import { getProducts, getCategories } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { Hero } from "@/components/home/Hero";
import { HomeCollectionSection } from "@/components/home/HomeCollectionSection";
import { CustomizationSection } from "@/components/home/CustomizationSection";
import { OccasionsSection } from "@/components/home/OccasionsSection";
import { WhatsAppCTASection } from "@/components/home/WhatsAppCTASection";
import { FadeUp } from "@/components/ui/FadeUp";
import { generatePageMetadata } from "@/lib/seo/metadata";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return generatePageMetadata(
    {
      title: settings.homepageTitle || settings.seoTitle,
      description: settings.homepageDescription || settings.seoDescription,
      path: "/",
    },
    settings
  );
}

export default async function HomePage() {
  const [homepage, products, categories] = await Promise.all([
    getHomepageData(),
    getProducts(),
    getCategories(),
  ]);

  return (
    <>
      {(homepage.hero?.active ?? true) && <Hero data={homepage.hero} />}

      {(homepage.collection?.active ?? true) && (
        <FadeUp>
          <HomeCollectionSection
            products={products}
            categories={categories}
            eyebrow={homepage.collection?.eyebrow || "Our Signature Range"}
            title={homepage.collection?.title || "Our Brownie Collection"}
            description={
              homepage.collection?.description ||
              "From classic fudgy to unique flavours, discover brownies that make every bite special."
            }
          />
        </FadeUp>
      )}

      {(homepage.customization?.active ?? true) && (
        <FadeUp>
          <CustomizationSection data={homepage.customization} />
        </FadeUp>
      )}

      {(homepage.occasions?.active ?? true) && (
        <FadeUp>
          <OccasionsSection data={homepage.occasions} />
        </FadeUp>
      )}

      {(homepage.whatsappCta?.active ?? true) && (
        <FadeUp>
          <WhatsAppCTASection data={homepage.whatsappCta} />
        </FadeUp>
      )}
    </>
  );
}
