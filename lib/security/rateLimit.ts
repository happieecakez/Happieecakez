import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// ============================================================================
// 1. POLICY DEFINITIONS
// ============================================================================

export type RateLimitPolicyId =
  | "admin_auth"
  | "enquiry"
  | "analytics"
  | "public_offers"
  | "public_offer_detail"
  | "public_settings"
  | "public_homepage";

interface PolicyConfig {
  limit: number;
  windowMs: number;
  upstashWindow: `${number} ${"s" | "m" | "h" | "d"}`;
  prefix: string;
  sensitive: boolean;
}

export const RATE_LIMIT_POLICIES: Record<RateLimitPolicyId, PolicyConfig> = {
  admin_auth: {
    limit: 5,
    windowMs: 15 * 60 * 1000,
    upstashWindow: "15 m",
    prefix: "rl:admin_auth",
    sensitive: true,
  },
  enquiry: {
    limit: 10,
    windowMs: 10 * 60 * 1000,
    upstashWindow: "10 m",
    prefix: "rl:enquiry",
    sensitive: false,
  },
  analytics: {
    limit: 60,
    windowMs: 60 * 1000,
    upstashWindow: "1 m",
    prefix: "rl:analytics",
    sensitive: false,
  },
  public_offers: {
    limit: 120,
    windowMs: 60 * 1000,
    upstashWindow: "1 m",
    prefix: "rl:public_offers",
    sensitive: false,
  },
  public_offer_detail: {
    limit: 120,
    windowMs: 60 * 1000,
    upstashWindow: "1 m",
    prefix: "rl:public_offer_detail",
    sensitive: false,
  },
  public_settings: {
    limit: 120,
    windowMs: 60 * 1000,
    upstashWindow: "1 m",
    prefix: "rl:public_settings",
    sensitive: false,
  },
  public_homepage: {
    limit: 120,
    windowMs: 60 * 1000,
    upstashWindow: "1 m",
    prefix: "rl:public_homepage",
    sensitive: false,
  },
};

export interface RateLimitOptions {
  maxRequests?: number;
  limit?: number;
  windowMs?: number;
}

export interface RateLimitResult {
  success: boolean;
  allowed: boolean;
  remaining: number;
  limit: number;
  resetTime: number;
  resetInSeconds: number;
  mode: "distributed" | "fallback" | "unavailable";
  unavailable?: boolean;
}

// ============================================================================
// 2. IN-MEMORY BOUNDED FALLBACK STORE (Local Dev / Outage Safeguard Only)
// ============================================================================

export const DEFAULT_MAX_FALLBACK_ENTRIES = 10_000;

export function getMaxFallbackEntries(): number {
  const raw = process.env.RATE_LIMIT_FALLBACK_MAX_ENTRIES;
  if (!raw) return DEFAULT_MAX_FALLBACK_ENTRIES;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_FALLBACK_ENTRIES;
}

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

export function pruneExpiredFallbackEntries(now: number = Date.now()): number {
  let removed = 0;
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime) {
      rateLimitStore.delete(key);
      removed += 1;
    }
  }
  return removed;
}

export function getFallbackStoreSize(): number {
  return rateLimitStore.size;
}

export function clearFallbackStore(): void {
  rateLimitStore.clear();
}

if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    pruneExpiredFallbackEntries(Date.now());
  }, 5 * 60 * 1000);
  if (typeof timer === "object" && "unref" in timer && typeof timer.unref === "function") {
    timer.unref();
  }
}

export function checkRateLimit(
  key: string,
  optionsOrLimit: RateLimitOptions | number = 10,
  windowMsArg: number = 60 * 1000
): RateLimitResult {
  let maxRequests = 10;
  let windowMs = 60 * 1000;

  if (typeof optionsOrLimit === "number") {
    maxRequests = optionsOrLimit;
    windowMs = windowMsArg;
  } else if (optionsOrLimit && typeof optionsOrLimit === "object") {
    maxRequests = optionsOrLimit.maxRequests || optionsOrLimit.limit || 10;
    windowMs = optionsOrLimit.windowMs || 60 * 1000;
  }

  const now = Date.now();
  const existing = rateLimitStore.get(key);

  if (!existing || now > existing.resetTime) {
    if (existing) {
      rateLimitStore.delete(key);
    }

    const maxEntries = getMaxFallbackEntries();
    if (rateLimitStore.size >= maxEntries) {
      pruneExpiredFallbackEntries(now);
      while (rateLimitStore.size >= maxEntries) {
        const oldestKey = rateLimitStore.keys().next().value;
        if (oldestKey === undefined) break;
        rateLimitStore.delete(oldestKey);
      }
    }

    const resetTime = now + windowMs;
    rateLimitStore.set(key, { count: 1, resetTime });
    return {
      success: true,
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      limit: maxRequests,
      resetTime,
      resetInSeconds: Math.ceil(windowMs / 1000),
      mode: "fallback",
    };
  }

  // Refresh insertion order for LRU eviction
  rateLimitStore.delete(key);
  rateLimitStore.set(key, existing);

  if (existing.count >= maxRequests) {
    return {
      success: false,
      allowed: false,
      remaining: 0,
      limit: maxRequests,
      resetTime: existing.resetTime,
      resetInSeconds: Math.max(1, Math.ceil((existing.resetTime - now) / 1000)),
      mode: "fallback",
    };
  }

  existing.count += 1;
  return {
    success: true,
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    limit: maxRequests,
    resetTime: existing.resetTime,
    resetInSeconds: Math.max(1, Math.ceil((existing.resetTime - now) / 1000)),
    mode: "fallback",
  };
}

export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

// ============================================================================
// 3. UPSTASH REDIS INITIALIZATION & INSTANCE CACHE
// ============================================================================

const REDIS_TIMEOUT_MS = 2500;

let cachedConfigKey = "";
let cachedRedis: Redis | null = null;
const cachedLimiters = new Map<RateLimitPolicyId, Ratelimit>();

function getUpstashConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  if (!url || !token) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, token };
}

function getUpstashLimiter(policyId: RateLimitPolicyId): Ratelimit | null {
  const cfg = getUpstashConfig();
  if (!cfg) {
    cachedConfigKey = "";
    cachedRedis = null;
    cachedLimiters.clear();
    return null;
  }

  const nextKey = `${cfg.url}|${cfg.token.length}`;
  if (nextKey !== cachedConfigKey || !cachedRedis) {
    cachedConfigKey = nextKey;
    cachedRedis = new Redis({ url: cfg.url, token: cfg.token });
    cachedLimiters.clear();
  }

  let limiter = cachedLimiters.get(policyId);
  if (!limiter) {
    const policy = RATE_LIMIT_POLICIES[policyId];
    limiter = new Ratelimit({
      redis: cachedRedis,
      limiter: Ratelimit.slidingWindow(policy.limit, policy.upstashWindow),
      prefix: policy.prefix,
      analytics: false,
    });
    cachedLimiters.set(policyId, limiter);
  }
  return limiter;
}

// ============================================================================
// 4. SAFE CLIENT IP EXTRACTION (Anti-Spoofing)
// ============================================================================

const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6_REGEX = /^[0-9a-fA-F:]{2,45}$/;

function normalizeValidIp(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  let candidate = raw.trim();
  if (!candidate || candidate.length > 64) return null;

  // Strip IPv6 brackets and optional :port on IPv4
  if (candidate.startsWith("[")) {
    const endBracket = candidate.indexOf("]");
    if (endBracket > 1) {
      candidate = candidate.slice(1, endBracket);
    }
  } else if (candidate.includes(".") && candidate.includes(":")) {
    const lastColon = candidate.lastIndexOf(":");
    const maybePort = candidate.slice(lastColon + 1);
    if (/^\d+$/.test(maybePort)) {
      candidate = candidate.slice(0, lastColon);
    }
  }

  if (IPV4_REGEX.test(candidate)) return candidate;
  if (candidate.includes(":") && IPV6_REGEX.test(candidate)) return candidate.toLowerCase();
  return null;
}

function extractRightmostValidIp(headerValue?: string | null): string | null {
  if (!headerValue) return null;
  const parts = headerValue.split(",");
  for (let i = parts.length - 1; i >= 0; i--) {
    const valid = normalizeValidIp(parts[i]);
    if (valid) return valid;
  }
  return null;
}

/**
 * Extracts client IP preferring platform-verified headers.
 * Uses the rightmost valid IP in forwarded headers (appended by trusted proxy)
 * to prevent attackers from spoofing left-hand entries.
 */
export function getClientIp(req: Request): string {
  const vercelIp = extractRightmostValidIp(req.headers.get("x-vercel-forwarded-for"));
  if (vercelIp) return vercelIp;

  const realIp = normalizeValidIp(req.headers.get("x-real-ip"));
  if (realIp) return realIp;

  const cfIp = normalizeValidIp(req.headers.get("cf-connecting-ip"));
  if (cfIp) return cfIp;

  const forwardedIp = extractRightmostValidIp(req.headers.get("x-forwarded-for"));
  if (forwardedIp) return forwardedIp;

  return "unknown";
}

// ============================================================================
// 5. DISTRIBUTED POLICY ENFORCEMENT & RESPONSE HELPERS
// ============================================================================

function buildSensitiveUnavailableResult(policy: PolicyConfig): RateLimitResult {
  const retrySeconds = 60;
  return {
    success: false,
    allowed: false,
    remaining: 0,
    limit: policy.limit,
    resetTime: Date.now() + retrySeconds * 1000,
    resetInSeconds: retrySeconds,
    mode: "unavailable",
    unavailable: true,
  };
}

async function runSinglePolicy(
  policyId: RateLimitPolicyId,
  identifier: string
): Promise<RateLimitResult> {
  const policy = RATE_LIMIT_POLICIES[policyId];
  const fallbackKey = `${policy.prefix}:${identifier}`;
  const isProd = process.env.NODE_ENV === "production";
  const limiter = getUpstashLimiter(policyId);

  if (!limiter) {
    if (isProd && policy.sensitive) {
      console.error(`[RateLimit] Distributed Redis is required in production for sensitive policy "${policyId}". Failing closed.`);
      return buildSensitiveUnavailableResult(policy);
    }
    // Bounded in-memory fallback (dev/non-sensitive safeguard; not distributed across instances)
    return checkRateLimit(fallbackKey, policy.limit, policy.windowMs);
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error("Redis rate-limit timeout")), REDIS_TIMEOUT_MS);
    });
    const res = await Promise.race([limiter.limit(identifier), timeoutPromise]);
    const now = Date.now();
    const resetTime = typeof res.reset === "number" ? res.reset : now + policy.windowMs;
    const resetInSeconds = Math.max(1, Math.ceil((resetTime - now) / 1000));

    return {
      success: res.success,
      allowed: res.success,
      remaining: Math.max(0, res.remaining),
      limit: res.limit,
      resetTime,
      resetInSeconds,
      mode: "distributed",
    };
  } catch {
    if (isProd && policy.sensitive) {
      console.error(`[RateLimit] Distributed Redis unavailable for sensitive policy "${policyId}" in production. Failing closed.`);
      return buildSensitiveUnavailableResult(policy);
    }
    // Redis error or timeout on non-sensitive or non-prod route: apply bounded local fallback
    console.warn(`[RateLimit] Distributed Redis unavailable for ${policyId}; applying bounded local fallback.`);
    return checkRateLimit(fallbackKey, policy.limit, policy.windowMs);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}

export async function enforcePolicyRateLimit(
  req: Request,
  policyId: RateLimitPolicyId,
  subjectKey?: string
): Promise<RateLimitResult> {
  const clientIp = getClientIp(req);
  const identifier = subjectKey ? `${clientIp}:${subjectKey}` : clientIp;
  return runSinglePolicy(policyId, identifier);
}

export async function enforcePoliciesRateLimit(
  req: Request,
  policyIds: RateLimitPolicyId[],
  subjectKey?: string
): Promise<RateLimitResult> {
  const clientIp = getClientIp(req);
  const identifier = subjectKey ? `${clientIp}:${subjectKey}` : clientIp;

  let mostRestrictive: RateLimitResult | null = null;
  for (const policyId of policyIds) {
    const res = await runSinglePolicy(policyId, identifier);
    if (!res.success) {
      return res;
    }
    if (!mostRestrictive || res.remaining < mostRestrictive.remaining) {
      mostRestrictive = res;
    }
  }

  return (
    mostRestrictive || {
      success: true,
      allowed: true,
      remaining: 0,
      limit: 0,
      resetTime: Date.now(),
      resetInSeconds: 1,
      mode: "fallback",
    }
  );
}

export function buildRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "RateLimit-Limit": result.limit.toString(),
    "RateLimit-Remaining": result.remaining.toString(),
    "RateLimit-Reset": Math.ceil(result.resetTime / 1000).toString(),
  };
  if (!result.success) {
    headers["Retry-After"] = result.resetInSeconds.toString();
  }
  return headers;
}

export function createRateLimitExceededResponse(
  result: RateLimitResult,
  message: string = "Too many requests. Please try again later."
): NextResponse {
  if (result.unavailable || result.mode === "unavailable") {
    return NextResponse.json(
      {
        success: false,
        error: "Rate-limit protection is temporarily unavailable. Please try again shortly.",
      },
      {
        status: 503,
        headers: {
          "Retry-After": result.resetInSeconds.toString(),
        },
      }
    );
  }

  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    {
      status: 429,
      headers: buildRateLimitHeaders(result),
    }
  );
}
