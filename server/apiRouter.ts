import { NextRequest, NextResponse, runWithRequestCookies } from "./nextCompat";
import fs from "node:fs";
import path from "node:path";
import { verifyAdminSessionEdge } from "@/lib/admin/auth";
import { withAdminNoStore } from "@/lib/admin/headers";
import { validateTrustedOrigin } from "@/lib/security/csrf";
import { getHomepageData } from "@/lib/data/homepageStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import {
  getProducts,
  getCategories,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/products";
import {
  getAdminProducts,
  getAdminCategories,
  getAdminOffers,
  getAdminEnquiries,
  getActiveOffers,
  getOfferBySlug,
  getAdminDashboardStats,
} from "@/lib/data/adminStore";
import {
  getAdminCustomizationStyles,
  getAdminCustomizationFlavours,
  getAdminCustomizationToppings,
  getOccasions,
} from "@/lib/data/customizationStore";
import { DEFAULT_SITE_URL } from "@/lib/seo/constants";
import {
  generateProductSchema,
  generateOrganizationSchema,
  generateLocalBusinessSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo/structured-data";

// Import all 26 existing Next.js API Route Handlers directly (zero duplicated business logic)
import * as apiAnalytics from "@/app/api/analytics/route";
import * as apiEnquiries from "@/app/api/enquiries/route";
import * as apiHomepage from "@/app/api/homepage/route";
import * as apiOffers from "@/app/api/offers/route";
import * as apiOffersSlug from "@/app/api/offers/[slug]/route";
import * as apiSettings from "@/app/api/settings/route";

import * as adminAuth from "@/app/api/admin/auth/route";
import * as adminAnalytics from "@/app/api/admin/analytics/route";
import * as adminCategories from "@/app/api/admin/categories/route";
import * as adminCategoriesId from "@/app/api/admin/categories/[id]/route";
import * as adminCustomization from "@/app/api/admin/customization/route";
import * as adminEnquiries from "@/app/api/admin/enquiries/route";
import * as adminEnquiriesId from "@/app/api/admin/enquiries/[id]/route";
import * as adminEnquiriesExport from "@/app/api/admin/enquiries/export/route";
import * as adminHomepage from "@/app/api/admin/homepage/route";
import * as adminMedia from "@/app/api/admin/media/route";
import * as adminMediaId from "@/app/api/admin/media/[id]/route";
import * as adminMediaUsage from "@/app/api/admin/media/usage/route";
import * as adminOffers from "@/app/api/admin/offers/route";
import * as adminOffersId from "@/app/api/admin/offers/[id]/route";
import * as adminOffersDuplicate from "@/app/api/admin/offers/[id]/duplicate/route";
import * as adminProducts from "@/app/api/admin/products/route";
import * as adminProductsId from "@/app/api/admin/products/[id]/route";
import * as adminProductsDuplicate from "@/app/api/admin/products/[id]/duplicate/route";
import * as adminSettings from "@/app/api/admin/settings/route";

type RouteModule = Record<string, unknown>;

async function invokeHandler(
  mod: RouteModule,
  method: string,
  req: NextRequest,
  params?: Record<string, string>
): Promise<Response> {
  const fn = mod[method.toUpperCase()];
  if (typeof fn !== "function") {
    return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 });
  }
  const ctx = params ? { params: Promise.resolve(params) } : undefined;
  return await (fn as (r: NextRequest, c?: { params: Promise<Record<string, string>> }) => Promise<Response>)(
    req,
    ctx
  );
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function handleSitemapXml(): Promise<Response> {
  const [settings, allProducts, allCategories, activeOffers] = await Promise.all([
    getSiteSettings(),
    getAdminProducts(),
    getAdminCategories(),
    getActiveOffers(),
  ]);
  const baseUrl = (settings.canonicalBaseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const nowIso = new Date().toISOString();

  const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: `${baseUrl}`, lastmod: nowIso, changefreq: "weekly", priority: "1.0" },
    { loc: `${baseUrl}/brownies`, lastmod: nowIso, changefreq: "weekly", priority: "0.9" },
    { loc: `${baseUrl}/customize`, lastmod: nowIso, changefreq: "monthly", priority: "0.8" },
    { loc: `${baseUrl}/offers`, lastmod: nowIso, changefreq: "weekly", priority: "0.8" },
    { loc: `${baseUrl}/about`, lastmod: nowIso, changefreq: "monthly", priority: "0.6" },
    { loc: `${baseUrl}/contact`, lastmod: nowIso, changefreq: "monthly", priority: "0.6" },
    { loc: `${baseUrl}/faq`, lastmod: nowIso, changefreq: "monthly", priority: "0.5" },
    ...allCategories
      .filter((c) => c.active !== false)
      .map((c) => ({
        loc: `${baseUrl}/brownies/${c.slug}`,
        lastmod: nowIso,
        changefreq: "weekly",
        priority: "0.8",
      })),
    ...allProducts
      .filter((p) => p.active !== false && !p.noindex)
      .map((p) => ({
        loc: `${baseUrl}/brownies/${p.slug}`,
        lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString() : nowIso,
        changefreq: "weekly",
        priority: "0.8",
      })),
    ...activeOffers
      .filter((o) => o.active !== false && !o.noindex)
      .map((o) => ({
        loc: `${baseUrl}/offers/${o.slug}`,
        lastmod: o.updatedAt ? new Date(o.updatedAt).toISOString() : nowIso,
        changefreq: "weekly",
        priority: "0.7",
      })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
    )
    .join("\n")}\n</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

async function handleRobotsTxt(): Promise<Response> {
  const settings = await getSiteSettings();
  const baseUrl = (settings.canonicalBaseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const body = settings.robotsNoIndex
    ? `User-agent: *\nDisallow: /\nSitemap: ${baseUrl}/sitemap.xml\n`
    : `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`;

  return new Response(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function readIndexTemplate(): string {
  const distPath = path.resolve(process.cwd(), "dist", "index.html");
  const rootPath = path.resolve(process.cwd(), "index.html");
  if (fs.existsSync(distPath)) return fs.readFileSync(distPath, "utf8");
  if (fs.existsSync(rootPath)) return fs.readFileSync(rootPath, "utf8");
  return "<!doctype html><html><head><title>Happiee-Cakez</title></head><body><div id=\"root\"></div></body></html>";
}

async function handleSeoHtml(routePath: string): Promise<Response> {
  const settings = await getSiteSettings();
  const baseUrl = (settings.canonicalBaseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const brand = settings.brandName || "Happiee-Cakez";
  let title = settings.homepageTitle || settings.seoTitle || `${brand} | Brownies & Custom Brownie Cakes`;
  let description = settings.homepageDescription || settings.seoDescription || "";
  let ogImage = settings.defaultOgImage || "";
  const schemas: unknown[] = [
    generateOrganizationSchema(settings),
    generateLocalBusinessSchema(settings),
  ];

  const cleanRoute = routePath.split("?")[0] || "/";
  if (cleanRoute === "/brownies") {
    title = `Brownies | ${brand}`;
    description = "Explore our complete collection of handmade brownies, signature creations, classic flavours, eggless selections, and customizable party slabs.";
  } else if (cleanRoute === "/offers") {
    title = `Offers & Combos | ${brand}`;
    description = "Discover exclusive seasonal discounts, assorted brownie bundle promotions, and celebration specials baked fresh by Happiee-Cakez.";
  } else if (cleanRoute.startsWith("/brownies/")) {
    const slug = cleanRoute.replace("/brownies/", "");
    const [product, categories] = await Promise.all([getProductBySlug(slug), getCategories()]);
    if (product) {
      title = product.seoTitle || `${product.name} | ${brand}`;
      description = product.seoDescription || product.shortDescription || product.description;
      if (product.image) ogImage = product.image;
      schemas.push(generateProductSchema(product, settings));
      schemas.push(
        generateBreadcrumbSchema(
          [
            { name: "Home", url: "/" },
            { name: "Brownies", url: "/brownies" },
            { name: product.name, url: `/brownies/${product.slug}` },
          ],
          baseUrl
        )
      );
    } else {
      const cat = categories.find((c) => c.slug === slug && c.active !== false);
      if (cat) {
        title = `${cat.name} | ${brand}`;
        description = cat.description || `Explore ${cat.name} handcrafted brownies from ${brand}.`;
      }
    }
  } else if (cleanRoute.startsWith("/offers/")) {
    const slug = cleanRoute.replace("/offers/", "");
    const offer = await getOfferBySlug(slug);
    if (offer) {
      title = offer.seoTitle || `${offer.title} | ${brand}`;
      description = offer.seoDescription || offer.shortDescription || offer.description;
      if (offer.bannerImage) ogImage = offer.bannerImage;
    }
  }

  const canonical = cleanRoute === "/" ? baseUrl : `${baseUrl}${cleanRoute}`;
  const headInjection = [
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    ogImage ? `<meta property="og:image" content="${escapeAttr(ogImage)}" />` : "",
    `<meta name="twitter:card" content="${escapeAttr(settings.twitterCard || "summary_large_image")}" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    ...schemas.map(
      (s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`
    ),
  ]
    .filter(Boolean)
    .join("\n    ");

  let html = readIndexTemplate();
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeAttr(description)}" />`
  );
  html = html.replace("</head>", `    ${headInjection}\n  </head>`);

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function handleApiRequest(rawReq: Request): Promise<Response> {
  const url = new URL(rawReq.url, "http://localhost");
  const pathname = url.pathname;
  const method = rawReq.method.toUpperCase();

  // SEO endpoints
  if (pathname === "/sitemap.xml" && method === "GET") {
    return handleSitemapXml();
  }
  if (pathname === "/robots.txt" && method === "GET") {
    return handleRobotsTxt();
  }
  if (pathname === "/api/seo-html" && method === "GET") {
    const route = url.searchParams.get("route") || "/";
    return handleSeoHtml(route);
  }

  // Enforce Admin API Protection matching middleware.ts
  if (pathname.startsWith("/api/admin") && pathname !== "/api/admin/auth") {
    const reqForAuth = new NextRequest(rawReq.url, { headers: rawReq.headers });
    const isAuthed = await verifyAdminSessionEdge(reqForAuth);
    if (!isAuthed) {
      return withAdminNoStore(
        NextResponse.json(
          { error: "Unauthorized. Admin authentication required." },
          { status: 401 }
        )
      );
    }
  }

  const body =
    method === "GET" || method === "HEAD" ? undefined : await rawReq.arrayBuffer();

  const nextReq = new NextRequest(rawReq.url, {
    method,
    headers: rawReq.headers,
    body,
  });

  const response = await runWithRequestCookies(nextReq, async () => {
    // Public data bootstrap endpoints for Vite SPA
    if (pathname === "/api/public/bootstrap" && method === "GET") {
      const [homepage, products, categories, activeOffers, settings] = await Promise.all([
        getHomepageData(),
        getProducts(),
        getCategories(),
        getActiveOffers(),
        getSiteSettings(),
      ]);
      return NextResponse.json({ homepage, products, categories, activeOffers, settings });
    }

    if (pathname === "/api/public/product" && method === "GET") {
      const slug = url.searchParams.get("slug") || "";
      const product = await getProductBySlug(slug);
      if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const [relatedProducts, activeOffers, settings] = await Promise.all([
        getRelatedProducts(product.id, 4),
        getActiveOffers(),
        getSiteSettings(),
      ]);
      return NextResponse.json({ product, relatedProducts, activeOffers, settings });
    }

    if (pathname === "/api/public/customization" && method === "GET") {
      const [styles, flavours, toppings, occasions, settings] = await Promise.all([
        getAdminCustomizationStyles(),
        getAdminCustomizationFlavours(),
        getAdminCustomizationToppings(),
        getOccasions(),
        getSiteSettings(),
      ]);
      return NextResponse.json({
        styles: styles.filter((s) => s.active !== false),
        flavours: flavours.filter((f) => f.active !== false),
        toppings: toppings.filter((t) => t.active !== false),
        occasions,
        settings,
      });
    }

    if (pathname === "/api/admin/bootstrap" && method === "GET") {
      const [
        products,
        categories,
        offers,
        enquiries,
        settings,
        homepage,
        styles,
        flavours,
        toppings,
        occasions,
        stats,
      ] = await Promise.all([
        getAdminProducts(),
        getAdminCategories(),
        getAdminOffers(),
        getAdminEnquiries(),
        getSiteSettings(),
        getHomepageData(),
        getAdminCustomizationStyles(),
        getAdminCustomizationFlavours(),
        getAdminCustomizationToppings(),
        getOccasions(),
        getAdminDashboardStats(),
      ]);
      return NextResponse.json({
        products,
        categories,
        offers,
        enquiries,
        settings,
        homepage,
        customization: { styles, flavours, toppings, occasions },
        stats,
      });
    }

    // Enforce Trusted-Origin CSRF validation on state-changing Admin API requests
    if (pathname.startsWith("/api/admin")) {
      const csrfCheck = validateTrustedOrigin(nextReq);
      if (!csrfCheck.ok) {
        return NextResponse.json({ error: csrfCheck.error }, { status: csrfCheck.status });
      }
    }

    // Exact static API routes
    const staticRoutes: Record<string, RouteModule> = {
      "/api/analytics": apiAnalytics,
      "/api/enquiries": apiEnquiries,
      "/api/homepage": apiHomepage,
      "/api/offers": apiOffers,
      "/api/settings": apiSettings,
      "/api/admin/auth": adminAuth,
      "/api/admin/analytics": adminAnalytics,
      "/api/admin/categories": adminCategories,
      "/api/admin/customization": adminCustomization,
      "/api/admin/enquiries": adminEnquiries,
      "/api/admin/enquiries/export": adminEnquiriesExport,
      "/api/admin/homepage": adminHomepage,
      "/api/admin/media": adminMedia,
      "/api/admin/media/usage": adminMediaUsage,
      "/api/admin/offers": adminOffers,
      "/api/admin/products": adminProducts,
      "/api/admin/settings": adminSettings,
    };

    if (staticRoutes[pathname]) {
      return invokeHandler(staticRoutes[pathname], method, nextReq);
    }

    // Dynamic API routes
    let m: RegExpMatchArray | null;
    if ((m = pathname.match(/^\/api\/offers\/([^/]+)$/))) {
      return invokeHandler(apiOffersSlug, method, nextReq, { slug: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/categories\/([^/]+)$/))) {
      return invokeHandler(adminCategoriesId, method, nextReq, { id: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/enquiries\/([^/]+)$/))) {
      return invokeHandler(adminEnquiriesId, method, nextReq, { id: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/media\/([^/]+)$/))) {
      return invokeHandler(adminMediaId, method, nextReq, { id: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/offers\/([^/]+)\/duplicate$/))) {
      return invokeHandler(adminOffersDuplicate, method, nextReq, { id: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/offers\/([^/]+)$/))) {
      return invokeHandler(adminOffersId, method, nextReq, { id: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/products\/([^/]+)\/duplicate$/))) {
      return invokeHandler(adminProductsDuplicate, method, nextReq, { id: m[1] });
    }
    if ((m = pathname.match(/^\/api\/admin\/products\/([^/]+)$/))) {
      return invokeHandler(adminProductsId, method, nextReq, { id: m[1] });
    }

    return NextResponse.json({ error: "API route not found" }, { status: 404 });
  });

  return pathname.startsWith("/api/admin") ? withAdminNoStore(response) : response;
}
