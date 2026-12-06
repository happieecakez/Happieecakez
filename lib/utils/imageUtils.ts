/**
 * Image normalization and safe remote pattern utilities.
 */

// Prefix mappings for broken/mismatched legacy external URLs to verified local brownie assets
const PREFIX_FALLBACK_MAPPINGS: Array<[string, string]> = [
  ["ibb.co/v6tfLB36", "/customizer/previews/classic-pure-fudge.jpg"],
  ["i.ibb.co/TxCJPT4x", "/customizer/previews/classic-pure-fudge.jpg"],
  ["photo-1541781774459-bb2af2f05b55", "/customizer/previews/classic-pure-fudge.jpg"],
  ["photo-1514944298352-73a7c6f076b4", "/customizer/previews/brownie-box-gourmet.jpg"],
  ["photo-1606313564200", "/customizer/previews/classic-fudge-drizzle.jpg"],
  ["photo-1551024709", "/customizer/previews/classic-salted-caramel-drizzle.jpg"],
  ["photo-1579372786545", "/customizer/flavours/nutella.jpg"],
  ["photo-1624353365286", "/customizer/previews/slab-celebration-brownie.jpg"],
  ["photo-1509440159596", "/customizer/previews/brookie-cookie-topping.jpg"],
  ["photo-1589218436045", "/customizer/flavours/biscoff.jpg"],
  ["classic-fudge-chips-ganache.jpg", "/customizer/previews/classic-fudge-drizzle.jpg"],
];

/**
 * Normalizes image URLs, mapping known broken/mismatched external URLs
 * directly to verified local brownie photography.
 */
export function normalizeProductImageUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();

  for (const [pattern, localAsset] of PREFIX_FALLBACK_MAPPINGS) {
    if (trimmed.includes(pattern)) {
      return localAsset;
    }
  }

  return trimmed;
}

/**
 * Checks if an image URL's hostname is safely configured in next.config.ts remotePatterns.
 * If true, Next.js <Image> optimization can be safely used.
 * If false, the image should render with standard <img> to prevent runtime Next.js exceptions.
 */
export function isOptimizableRemotePattern(urlStr?: string | null): boolean {
  if (!urlStr || typeof urlStr !== "string") return false;
  const clean = urlStr.trim();

  // Local assets, base64 data URIs, and object blobs are always safe for Next.js Image
  if (clean.startsWith("/") || clean.startsWith("data:") || clean.startsWith("blob:")) {
    return true;
  }

  try {
    const { hostname } = new URL(clean);
    const configuredDomains = [
      "unsplash.com",
      "supabase.co",
      "ibb.co",
      "postimg.cc",
      "imgur.com",
      "cloudinary.com",
      "pixabay.com",
      "pexels.com",
    ];

    return configuredDomains.some(
      (d) => hostname === d || hostname.endsWith("." + d)
    );
  } catch {
    return false;
  }
}
