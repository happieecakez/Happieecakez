/**
 * Happiee-Cakez — Centralized Trusted-Origin CSRF Validation
 * Validates state-changing admin API requests against canonical server-configured
 * application origins. Never trusts incoming Host, X-Forwarded-Host, or Forwarded headers.
 */

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const DEV_LOCAL_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3005",
  "http://127.0.0.1:3005",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

export function isStateChangingMethod(method?: string | null): boolean {
  return STATE_CHANGING_METHODS.has((method || "GET").toUpperCase());
}

/**
 * Normalizes an Origin or Referer URL string into canonical `protocol//hostname[:port]`.
 * Rejects "null", credentials in URLs, non-HTTP(S) protocols, and malformed strings.
 */
export function normalizeOrigin(rawValue?: string | null): string | null {
  if (!rawValue || typeof rawValue !== "string") return null;
  const trimmed = rawValue.trim();
  if (!trimmed || trimmed.toLowerCase() === "null") return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

function addNormalizedHostOrigin(target: Set<string>, hostOrUrl?: string | null): void {
  if (!hostOrUrl || typeof hostOrUrl !== "string") return;
  const trimmed = hostOrUrl.trim();
  if (!trimmed) return;

  const candidate =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;
  const normalized = normalizeOrigin(candidate);
  if (normalized) {
    target.add(normalized);
  }
}

/**
 * Builds the trusted canonical origin allowlist solely from server-side configuration.
 * Never falls back to request Host or forwarded headers.
 */
export function getTrustedAdminOrigins(): Set<string> {
  const origins = new Set<string>();

  addNormalizedHostOrigin(origins, process.env.NEXT_PUBLIC_SITE_URL);
  addNormalizedHostOrigin(origins, process.env.SITE_URL);
  addNormalizedHostOrigin(origins, process.env.APP_URL);
  addNormalizedHostOrigin(origins, process.env.VERCEL_PROJECT_PRODUCTION_URL);
  addNormalizedHostOrigin(origins, process.env.VERCEL_URL);

  const extra = process.env.ADMIN_ALLOWED_ORIGINS || "";
  for (const entry of extra.split(",")) {
    addNormalizedHostOrigin(origins, entry);
  }

  if (process.env.NODE_ENV !== "production") {
    for (const devOrigin of DEV_LOCAL_ORIGINS) {
      origins.add(devOrigin);
    }
  }

  return origins;
}

export type CsrfValidationResult =
  | { ok: true; origin: string }
  | { ok: false; status: 403; error: string };

/**
 * Validates that a state-changing request originates from a trusted canonical origin.
 * - Uses `Origin` when present.
 * - Falls back to `Referer` only when `Origin` is absent.
 * - Rejects with HTTP 403 when both are absent, malformed, or untrusted.
 */
export function validateTrustedOrigin(req: Request): CsrfValidationResult {
  if (!isStateChangingMethod(req.method)) {
    return { ok: true, origin: "" };
  }

  const trustedOrigins = getTrustedAdminOrigins();
  if (trustedOrigins.size === 0) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: Trusted origin configuration is missing.",
    };
  }

  const rawOrigin = req.headers.get("origin");
  if (rawOrigin !== null) {
    const normalizedOrigin = normalizeOrigin(rawOrigin);
    if (!normalizedOrigin || !trustedOrigins.has(normalizedOrigin)) {
      return {
        ok: false,
        status: 403,
        error: "Forbidden: Untrusted or malformed request origin.",
      };
    }
    return { ok: true, origin: normalizedOrigin };
  }

  const rawReferer = req.headers.get("referer");
  if (rawReferer !== null) {
    const normalizedReferer = normalizeOrigin(rawReferer);
    if (!normalizedReferer || !trustedOrigins.has(normalizedReferer)) {
      return {
        ok: false,
        status: 403,
        error: "Forbidden: Untrusted or malformed request referer.",
      };
    }
    return { ok: true, origin: normalizedReferer };
  }

  return {
    ok: false,
    status: 403,
    error: "Forbidden: Missing Origin or Referer header.",
  };
}
