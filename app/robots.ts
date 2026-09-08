import { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/data/settingsStore";
import { DEFAULT_SITE_URL } from "@/lib/seo/constants";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const baseUrl = settings.canonicalBaseUrl || DEFAULT_SITE_URL;

  // If bakery admin explicitly toggled "Hide Entire Site from Search Engines"
  if (settings.robotsNoIndex) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      sitemap: `${baseUrl}/sitemap.xml`,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
