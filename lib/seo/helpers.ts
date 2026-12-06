import { DEFAULT_SITE_URL } from "./constants";

/**
 * Generate a canonical URL with consistent normalization:
 * - Strips query parameters and URL hashes
 * - Strips trailing slashes (except the root domain)
 * - Ensures a clean lowercase path
 */
export function generateCanonicalUrl(path?: string, baseUrl?: string): string {
  const base = (baseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  if (!path || path === "/" || path.trim() === "") {
    return base;
  }

  // Strip query params and hashes
  let cleanPath = path.split("?")[0].split("#")[0].trim();

  // Ensure leading slash
  if (!cleanPath.startsWith("/")) {
    cleanPath = `/${cleanPath}`;
  }

  // Remove trailing slashes
  cleanPath = cleanPath.replace(/\/+$/, "");

  // Lowercase path
  cleanPath = cleanPath.toLowerCase();

  return `${base}${cleanPath}`;
}

/**
 * Recursively cleans structured data objects:
 * - Strips undefined values and empty objects
 * - Keeps valid values intact
 * - Escapes potential string injection when serialized
 */
export function sanitizeJsonLd<T>(data: T): T {
  if (data === null || data === undefined) {
    return undefined as unknown as T;
  }

  if (Array.isArray(data)) {
    const cleaned = data
      .map((item) => sanitizeJsonLd(item))
      .filter((item) => item !== undefined && item !== null);
    return cleaned as unknown as T;
  }

  if (typeof data === "object") {
    const res: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const sanitized = sanitizeJsonLd(value);
      if (sanitized !== undefined && sanitized !== null && sanitized !== "") {
        res[key] = sanitized;
      }
    }
    return res as unknown as T;
  }

  if (typeof data === "string") {
    return data.trim() as unknown as T;
  }

  return data;
}

/**
 * Sanitizes and serializes JSON-LD for safe embedding inside <script type="application/ld+json">.
 * Escapes HTML-sensitive characters (<, >, &, U+2028, U+2029) so embedded strings such as
 * </script> cannot terminate the script element while remaining valid RFC 8259 JSON.
 */
export function serializeJsonLd(data: unknown): string | null {
  if (!data) return null;
  const sanitized = sanitizeJsonLd(data);
  if (sanitized === undefined || sanitized === null) return null;

  const json = JSON.stringify(sanitized);
  if (!json) return null;

  return json
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Truncate meta description smoothly to 140–160 characters without cutting words in half.
 */
export function truncateMetaDescription(text: string, maxLength = 160): string {
  if (!text) return "";
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;

  const sliced = cleaned.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > 100) {
    return `${sliced.slice(0, lastSpace)}...`;
  }
  return `${sliced}...`;
}

/**
 * Normalizes keyword collections into deduplicated array of clean strings.
 */
export function cleanKeywords(input?: string[] | string): string[] {
  if (!input) return [];

  const raw = Array.isArray(input) ? input : input.split(",");
  const set = new Set<string>();

  for (const item of raw) {
    const trimmed = item.trim();
    if (trimmed.length > 1) {
      set.add(trimmed);
    }
  }

  return Array.from(set);
}
