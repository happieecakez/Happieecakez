import React from "react";
import type { Metadata } from "next";
import { getHomepageData } from "@/lib/data/homepageStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { Hero } from "@/components/home/Hero";
import { SignatureSection } from "@/components/home/SignatureSection";
import { FlavoursSection } from "@/components/home/FlavoursSection";
import { CustomizationSection } from "@/components/home/CustomizationSection";
import { OccasionsSection } from "@/components/home/OccasionsSection";
import { WhyHappieeCakez } from "@/components/home/WhyHappieeCakez";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { OfferSection } from "@/components/home/OfferSection";
import { InstagramSection } from "@/components/home/InstagramSection";
import { WhatsAppCTASection } from "@/components/home/WhatsAppCTASection";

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
  const homepage = await getHomepageData();

  // Define section renderers with their CMS data and active/sortOrder states
  const sections: {
    key: string;
    active: boolean;
    sortOrder: number;
    component: React.ReactNode;
  }[] = [
    {
      key: "hero",
      active: homepage.hero?.active ?? true,
      sortOrder: homepage.hero?.sortOrder ?? 1,
      component: <Hero key="hero" data={homepage.hero} />,
    },
    {
      key: "signature",
      active: homepage.signature?.active ?? true,
      sortOrder: homepage.signature?.sortOrder ?? 2,
      component: <SignatureSection key="signature" data={homepage.signature} />,
    },
    {
      key: "collection",
      active: homepage.collection?.active ?? true,
      sortOrder: homepage.collection?.sortOrder ?? 3,
      component: <FlavoursSection key="collection" data={homepage.collection} />,
    },
    {
      key: "customization",
      active: homepage.customization?.active ?? true,
      sortOrder: homepage.customization?.sortOrder ?? 4,
      component: <CustomizationSection key="customization" data={homepage.customization} />,
    },
    {
      key: "occasions",
      active: homepage.occasions?.active ?? true,
      sortOrder: homepage.occasions?.sortOrder ?? 5,
      component: <OccasionsSection key="occasions" data={homepage.occasions} />,
    },
    {
      key: "whyUs",
      active: homepage.whyUs?.active ?? true,
      sortOrder: homepage.whyUs?.sortOrder ?? 6,
      component: <WhyHappieeCakez key="whyUs" data={homepage.whyUs} />,
    },
    {
      key: "story",
      active: homepage.story?.active ?? true,
      sortOrder: homepage.story?.sortOrder ?? 7,
      component: <BrandStorySection key="story" data={homepage.story} />,
    },
    {
      key: "offer",
      active: homepage.offer?.active ?? true,
      sortOrder: homepage.offer?.sortOrder ?? 8,
      component: <OfferSection key="offer" data={homepage.offer} />,
    },
    {
      key: "instagram",
      active: homepage.instagram?.active ?? true,
      sortOrder: homepage.instagram?.sortOrder ?? 9,
      component: <InstagramSection key="instagram" data={homepage.instagram} />,
    },
    {
      key: "whatsappCta",
      active: homepage.whatsappCta?.active ?? true,
      sortOrder: homepage.whatsappCta?.sortOrder ?? 10,
      component: <WhatsAppCTASection key="whatsappCta" data={homepage.whatsappCta} />,
    },
  ];

  // Filter out any deactivated sections, sort by sortOrder ascending, and render
  const renderedSections = sections
    .filter((sec) => sec.active)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((sec) => sec.component);

  return <>{renderedSections}</>;
}
