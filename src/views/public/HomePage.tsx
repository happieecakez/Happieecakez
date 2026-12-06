import React from "react";
import { useAppData } from "@/src/context/AppDataContext";
import { SeoHead } from "@/src/components/SeoHead";
import { Hero } from "@/components/home/Hero";
import { HomeCollectionSection } from "@/components/home/HomeCollectionSection";
import { CustomizationSection } from "@/components/home/CustomizationSection";
import { OccasionsSection } from "@/components/home/OccasionsSection";
import { WhatsAppCTASection } from "@/components/home/WhatsAppCTASection";
import { products as fallbackProducts } from "@/data/products";
import { categories as fallbackCategories } from "@/data/categories";
import type { HomepageData } from "@/types/homepage";

const fallbackHomepage: Partial<HomepageData> = {
  hero: {
    active: true,
    sortOrder: 1,
    badgeText: "Boutique Artisan Bakery",
    heading: "Brownies Made for Happy Moments.",
    description:
      "Handcrafted brownies, thoughtful flavours and custom creations made specially for you with pure chocolate and small-batch care.",
    primaryCtaText: "Explore Brownies",
    primaryCtaLink: "/brownies",
    secondaryCtaText: "Customize Yours",
    secondaryCtaLink: "/customize",
    image: "/images/backgrounds/hero-background.jpg",
    imageAlt: "Happiee-Cakez handcrafted fudgy brownies",
  },
  collection: {
    active: true,
    sortOrder: 3,
    eyebrow: "Our Signature Range",
    title: "Our Brownie Collection",
    description:
      "From classic fudgy to unique flavours, discover brownies that make every bite special.",
  },
  customization: {
    active: true,
    sortOrder: 4,
    title: "Your Brownie, Your Way.",
    description:
      "Bespoke letters, milestone numbers, and celebration slabs baked to order with personalized chocolate toppings.",
    ctaText: "Create Your Brownie",
    ctaLink: "/customize",
    image: "/customizer/previews/slab-celebration-brownie.jpg",
    imageAlt: "Custom celebration brownie slab",
    noticeText: "Custom creations require 24–48 hours advance booking",
  },
  occasions: {
    active: true,
    sortOrder: 5,
    eyebrow: "Special Gatherings",
    title: "Made for the Moment.",
    description: "Handcrafted brownies for every milestone and celebration.",
    items: [],
  },
  whatsappCta: {
    active: true,
    sortOrder: 9,
    title: "Ready to Order?",
    description: "Chat with us on WhatsApp for fresh batches and custom orders.",
    ctaText: "Enquire on WhatsApp",
  },
};

export const HomePage: React.FC = () => {
  const { data } = useAppData();
  const homepage = data?.homepage || fallbackHomepage;
  const products = data?.products || fallbackProducts;
  const categories = data?.categories || fallbackCategories;
  const settings = data?.settings;

  return (
    <>
      <SeoHead
        title={settings?.homepageTitle || settings?.seoTitle || "Happiee-Cakez | Brownies & Custom Brownie Cakes"}
        description={
          settings?.homepageDescription ||
          settings?.seoDescription ||
          "Handmade chocolate brownies, signature creations, and custom letter & number celebration brownies baked fresh in small batches. Enquire on WhatsApp."
        }
        path="/"
        canonicalBaseUrl={settings?.canonicalBaseUrl}
        ogImage={settings?.defaultOgImage}
      />

      {(homepage.hero?.active ?? true) && <Hero data={homepage.hero} />}

      {(homepage.collection?.active ?? true) && (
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
      )}

      {(homepage.customization?.active ?? true) && (
        <CustomizationSection data={homepage.customization} />
      )}

      {(homepage.occasions?.active ?? true) && (
        <OccasionsSection data={homepage.occasions} />
      )}

      {(homepage.whatsappCta?.active ?? true) && (
        <WhatsAppCTASection data={homepage.whatsappCta} />
      )}
    </>
  );
};
