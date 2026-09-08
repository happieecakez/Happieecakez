import { MetadataRoute } from "next";
import { getAdminProducts, getAdminCategories, getActiveOffers } from "@/lib/data/adminStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { DEFAULT_SITE_URL } from "@/lib/seo/constants";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, allProducts, allCategories, activeOffers] = await Promise.all([
    getSiteSettings(),
    getAdminProducts(),
    getAdminCategories(),
    getActiveOffers(),
  ]);

  const baseUrl = (settings.canonicalBaseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");

  // Core Static & Landing Pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/brownies`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/customize`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  // Dynamic Category Pages: only active categories containing active products
  const categoryPages: MetadataRoute.Sitemap = allCategories
    .filter((cat) => cat.active !== false)
    .map((cat) => ({
      url: `${baseUrl}/brownies/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  // Dynamic Active Products (Filter out inactive or noindexed products)
  const productPages: MetadataRoute.Sitemap = allProducts
    .filter((prod) => prod.active !== false && !prod.noindex)
    .map((prod) => ({
      url: `${baseUrl}/brownies/${prod.slug}`,
      lastModified: prod.updatedAt ? new Date(prod.updatedAt) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  // Dynamic Active Offers (Filter out inactive, expired, or noindexed offers)
  const offerPages: MetadataRoute.Sitemap = activeOffers
    .filter((offer) => offer.active !== false && !offer.noindex)
    .map((offer) => ({
      url: `${baseUrl}/offers/${offer.slug}`,
      lastModified: offer.updatedAt ? new Date(offer.updatedAt) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [...staticPages, ...categoryPages, ...productPages, ...offerPages];
}
