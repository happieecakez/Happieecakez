import React, { useEffect } from "react";
import { DEFAULT_SITE_URL } from "@/lib/seo/constants";

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  canonicalBaseUrl?: string;
  ogImage?: string;
  noindex?: boolean;
}

function upsertMeta(attrName: "name" | "property", attrValue: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  path = "/",
  canonicalBaseUrl,
  ogImage,
  noindex = false,
}) => {
  useEffect(() => {
    document.title = title;
    const baseUrl = (canonicalBaseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = cleanPath === "/" ? baseUrl : `${baseUrl}${cleanPath}`;

    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:type", "website");
    if (ogImage) upsertMeta("property", "og:image", ogImage);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonicalUrl);
  }, [title, description, path, canonicalBaseUrl, ogImage, noindex]);

  return null;
};
