import { cache } from "react";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { HomepageData } from "@/types/homepage";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/diagnostics";

const globalStore = globalThis as unknown as {
  __happieeHomepage?: HomepageData;
};

export const defaultHomepageData: HomepageData = {
  hero: {
    active: true,
    sortOrder: 1,
    badgeText: "Boutique Artisan Bakery • \"Your Daily Dose of Happiness\"",
    heading: "Brownies Made for Happy Moments.",
    description: "Handcrafted brownies, thoughtful flavours and custom creations made specially for you with pure chocolate and small-batch care.",
    primaryCtaText: "Explore Brownies",
    primaryCtaLink: "/brownies",
    secondaryCtaText: "Create Your Brownie",
    secondaryCtaLink: "/customize",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Happiee-Cakez handcrafted fudgy brownies with crinkly tops",
  },
  signature: {
    active: true,
    sortOrder: 2,
    eyebrow: "Crafted House Specialties",
    title: "Signature Brownies",
    description: "A few favourites made for those moments when ordinary chocolate just won't do.",
    productIds: ["chess-brownie", "brownie-bites-with-dip"],
  },
  collection: {
    active: true,
    sortOrder: 3,
    eyebrow: "Explore Our Full Range",
    title: "Handcrafted Brownie Collection",
    description: "Baked daily in small batches with genuine couverture chocolate. Choose your favourites or mix and match.",
  },
  customization: {
    active: true,
    sortOrder: 4,
    title: "Your Brownie, Your Way.",
    description: "Bespoke letters, milestone numbers, and celebration slabs baked to order with personalized chocolate toppings.",
    ctaText: "Create Your Brownie",
    ctaLink: "/customize",
    image: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Custom decorated celebration brownie slab for birthdays and milestones",
    noticeText: "Custom creations require 24–48 hours advance booking",
  },
  occasions: {
    active: true,
    sortOrder: 5,
    eyebrow: "Special Gatherings",
    title: "Made for the Moment.",
    description: "Whether celebrating a once-a-year milestone or honouring an ordinary sweet craving, there is a handmade brownie crafted for every occasion.",
    items: [
      {
        id: "birthday",
        title: "Birthdays",
        subtitle: "Milestone Celebrations",
        description: "Custom numbers, initials and party trays designed to make someone's day genuinely unforgettable.",
        image: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=800&q=80",
        link: "/customize",
        active: true,
        sortOrder: 1,
      },
      {
        id: "anniversary",
        title: "Anniversaries",
        subtitle: "Meaningful Moments",
        description: "Rich dark couverture slabs paired with artisanal toppings to celebrate shared years with sweetness.",
        image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80",
        link: "/customize",
        active: true,
        sortOrder: 2,
      },
      {
        id: "gifting",
        title: "Gifting & Care",
        subtitle: "Thoughtful Surprises",
        description: "Assorted brownie boxes wrapped with artisanal ribbons, packed fresh for housewarmings, thank-yous, and festive greetings.",
        image: "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=800&q=80",
        link: "/brownies",
        active: true,
        sortOrder: 3,
      },
      {
        id: "celebration",
        title: "Celebrations & Parties",
        subtitle: "Crowd Favourites",
        description: "Generous brownie bites and variety platters baked to share, linger over, and easily serve a crowd.",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
        link: "/brownies",
        active: true,
        sortOrder: 4,
      },
      {
        id: "corporate",
        title: "Corporate & Events",
        subtitle: "Client & Team Appreciation",
        description: "Bespoke gift boxes with elegant branding touches and bulk assortment hampers for corporate milestones.",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
        link: "/contact",
        active: true,
        sortOrder: 5,
      },
      {
        id: "just-because",
        title: "Just Because",
        subtitle: "Comfort in Chocolate",
        description: "No celebration needed. Slow evening treats, weekend coffee companions, and pure chocolate comfort.",
        image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80",
        link: "/brownies",
        active: true,
        sortOrder: 6,
      },
    ],
  },
  whyUs: {
    active: true,
    sortOrder: 6,
    eyebrow: "Our Commitment",
    title: "Little Things That Make Brownies Better.",
    description: "We focus on what matters: pure ingredients, patient baking, and heartfelt craftsmanship for every celebration.",
    items: [
      {
        id: "val-1",
        title: "Handcrafted",
        subtitle: "Small-batch baking",
        description: "Every tray is baked by hand with genuine couverture chocolate and attentive care, ensuring an authentic dense crumb.",
        active: true,
        sortOrder: 1,
      },
      {
        id: "val-2",
        title: "Custom Creations",
        subtitle: "Letters, numbers & slabs",
        description: "Personalized celebration shapes and custom weights crafted specifically for birthdays, anniversaries, and milestones.",
        active: true,
        sortOrder: 2,
      },
      {
        id: "val-3",
        title: "Eggless Option",
        subtitle: "Full fudginess, 100% eggless",
        description: "We craft our recipes so you can enjoy the same rich cocoa depth, crackly crust, and melt-in-mouth fudginess without eggs.",
        active: true,
        sortOrder: 3,
      },
      {
        id: "val-4",
        title: "Made for Gifting",
        subtitle: "Artisanal packaging",
        description: "Thoughtfully curated assorted boxes and celebratory slabs wrapped to deliver genuine joy right from the first glance.",
        active: true,
        sortOrder: 4,
      },
      {
        id: "val-5",
        title: "Custom Flavours on Pre-order",
        subtitle: "Your chocolate preference",
        description: "From delicate roasted nuts and Lotus Biscoff to molten lava cores, we happily accommodate custom flavor pairings on pre-order.",
        active: true,
        sortOrder: 5,
      },
    ],
  },
  story: {
    active: true,
    sortOrder: 7,
    tagline: "The Happiee-Cakez Kitchen",
    title: "A Little Bit of Happiness, Baked In.",
    paragraphs: [
      "At Happiee-Cakez, we believe that special moments deserve more than ordinary sweets. We bake handcrafted brownies with thoughtful flavours and bespoke creations made specially for you.",
      "Every batch begins with real chocolate couverture, slow melted and folded with care. We intentionally bake in small quantities to preserve the fudgy, rich interior and the delicate paper-thin crinkly crust that chocolate lovers cherish.",
      "From custom letter and number brownies that mark cherished birthdays to thoughtfully packaged gift boxes and quiet evening treats, our brownies are baked to be your daily dose of happiness.",
    ],
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Happiee-Cakez authentic handmade baking kitchen poster",
  },
  offer: {
    active: true,
    sortOrder: 8,
    headingOverride: "",
    descriptionOverride: "",
  },
  instagram: {
    active: true,
    sortOrder: 9,
    eyebrow: "Follow the Sweetness",
    title: "Follow the Happiness",
    description: "Behind-the-scenes bakes, fresh batch announcements, and celebration moments from our kitchen.",
    items: [
      {
        id: "post-1",
        image: "https://images.unsplash.com/photo-1514944298352-73a7c6f076b4?auto=format&fit=crop&w=600&q=80",
        alt: "Happiee-Cakez assorted brownie gift box tied with ribbon",
        caption: "Freshly packed weekend boxes heading out to chocolate lovers 🍫✨",
        active: true,
        sortOrder: 1,
      },
      {
        id: "post-2",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
        alt: "Brownie bites being dipped into warm chocolate ganache",
        caption: "Mini bites with warm dip. Dip, bite, repeat. Available in tubs for parties!",
        active: true,
        sortOrder: 2,
      },
      {
        id: "post-3",
        image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80",
        alt: "Classic fudge brownie with signature crinkle crust",
        caption: "That crinkly paper-thin top. Baked slow with 100% pure couverture.",
        active: true,
        sortOrder: 3,
      },
      {
        id: "post-4",
        image: "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=600&q=80",
        alt: "Custom birthday number brownie slab decorated with chocolate drops",
        caption: "Milestone birthdays deserve extra sweetness. Pre-order custom letters & numbers.",
        active: true,
        sortOrder: 4,
      },
    ],
  },
  whatsappCta: {
    active: true,
    sortOrder: 10,
    badgeText: "Direct Kitchen Enquiries & Custom Orders",
    title: "Have Something Special in Mind?",
    description: "Tell us what you're craving and we'll help you create it.",
    ctaText: "Chat on WhatsApp",
  },
  updatedAt: new Date().toISOString(),
};

if (!globalStore.__happieeHomepage) {
  globalStore.__happieeHomepage = JSON.parse(JSON.stringify(defaultHomepageData));
}

async function fetchHomepageDataUncached(): Promise<HomepageData> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("homepage_settings")
        .select("data")
        .eq("id", "current")
        .maybeSingle();
      if (!error && data && data.data) {
        return mergeWithDefaults(data.data as Partial<HomepageData>);
      }
      if (error) {
        logSupabaseError("getHomepageData", error);
      }
    } catch (err) {
      logSupabaseError("getHomepageData", err);
    }
  }

  return mergeWithDefaults(globalStore.__happieeHomepage || defaultHomepageData);
}

const getCachedHomepageData = unstable_cache(
  async () => fetchHomepageDataUncached(),
  ["public-homepage-settings"],
  { revalidate: 300, tags: ["homepage-settings"] }
);

export const getHomepageData = cache(async function getHomepageData(): Promise<HomepageData> {
  try {
    return await getCachedHomepageData();
  } catch {
    return fetchHomepageDataUncached();
  }
});

export async function updateHomepageData(
  patch: Partial<HomepageData>
): Promise<HomepageData> {
  const current = await fetchHomepageDataUncached();
  const updated: HomepageData = {
    ...current,
    ...patch,
    hero: { ...current.hero, ...(patch.hero || {}) },
    signature: { ...current.signature, ...(patch.signature || {}) },
    collection: { ...current.collection, ...(patch.collection || {}) },
    customization: { ...current.customization, ...(patch.customization || {}) },
    occasions: { ...current.occasions, ...(patch.occasions || {}) },
    whyUs: { ...current.whyUs, ...(patch.whyUs || {}) },
    story: { ...current.story, ...(patch.story || {}) },
    offer: { ...current.offer, ...(patch.offer || {}) },
    instagram: { ...current.instagram, ...(patch.instagram || {}) },
    whatsappCta: { ...current.whatsappCta, ...(patch.whatsappCta || {}) },
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("homepage_settings").upsert({
        id: "current",
        data: updated,
        updated_at: updated.updatedAt,
      });
      if (error) {
        logSupabaseError("updateHomepageData", error);
        throw new Error(`Failed to save homepage settings: ${error.message}`);
      }
    } catch (err) {
      logSupabaseError("updateHomepageData", err);
      throw err;
    }
  }

  try {
    revalidateTag("homepage-settings");
    revalidatePath("/");
  } catch {}

  globalStore.__happieeHomepage = updated;
  return updated;
}

function mergeWithDefaults(data: Partial<HomepageData>): HomepageData {
  return {
    hero: {
      ...defaultHomepageData.hero,
      ...(data.hero || {}),
      // Safe fallback if heading was left completely blank
      heading: data.hero?.heading?.trim() || defaultHomepageData.hero.heading,
      description: data.hero?.description?.trim() || defaultHomepageData.hero.description,
      image: data.hero?.image?.trim() || defaultHomepageData.hero.image,
    },
    signature: {
      ...defaultHomepageData.signature,
      ...(data.signature || {}),
      title: data.signature?.title?.trim() || defaultHomepageData.signature.title,
    },
    collection: {
      ...defaultHomepageData.collection,
      ...(data.collection || {}),
      title: data.collection?.title?.trim() || defaultHomepageData.collection.title,
    },
    customization: {
      ...defaultHomepageData.customization,
      ...(data.customization || {}),
      title: data.customization?.title?.trim() || defaultHomepageData.customization.title,
      image: data.customization?.image?.trim() || defaultHomepageData.customization.image,
    },
    occasions: {
      ...defaultHomepageData.occasions,
      ...(data.occasions || {}),
      items: data.occasions?.items || defaultHomepageData.occasions.items,
    },
    whyUs: {
      ...defaultHomepageData.whyUs,
      ...(data.whyUs || {}),
      items: data.whyUs?.items || defaultHomepageData.whyUs.items,
    },
    story: {
      ...defaultHomepageData.story,
      ...(data.story || {}),
      title: data.story?.title?.trim() || defaultHomepageData.story.title,
      image: data.story?.image?.trim() || defaultHomepageData.story.image,
      paragraphs: data.story?.paragraphs || defaultHomepageData.story.paragraphs,
    },
    offer: {
      ...defaultHomepageData.offer,
      ...(data.offer || {}),
    },
    instagram: {
      ...defaultHomepageData.instagram,
      ...(data.instagram || {}),
      items: data.instagram?.items || defaultHomepageData.instagram.items,
    },
    whatsappCta: {
      ...defaultHomepageData.whatsappCta,
      ...(data.whatsappCta || {}),
      title: data.whatsappCta?.title?.trim() || defaultHomepageData.whatsappCta.title,
    },
    updatedAt: data.updatedAt || defaultHomepageData.updatedAt,
  };
}
