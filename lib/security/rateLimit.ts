// In-memory sliding window rate limiter
// Thread-safe for single-instance Node and edge runtimes

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Periodic cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (now > record.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}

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
}

/**
 * Check if a request key is within allowed rate limits.
 * Accepts either:
 *  - checkRateLimit(key, { maxRequests: 5, windowMs: 60000 })
 *  - checkRateLimit(key, limit, windowMs)
 */
export function checkRateLimit(
  key: string,
  optionsOrLimit: RateLimitOptions | number = 10,
  windowMsArg: number = 60 * 1000
): RateLimitResult {
  let maxRequests = 10;
  let windowMs = 60 * 1000;

  if (typeof optionsOrLimit === 'number') {
    maxRequests = optionsOrLimit;
    windowMs = windowMsArg;
  } else if (optionsOrLimit && typeof optionsOrLimit === 'object') {
    maxRequests = optionsOrLimit.maxRequests || optionsOrLimit.limit || 10;
    windowMs = optionsOrLimit.windowMs || 60 * 1000;
  }

  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetTime) {
    const resetTime = now + windowMs;
    rateLimitStore.set(key, {
      count: 1,
      resetTime,
    });
    return {
      success: true,
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      limit: maxRequests,
      resetTime,
      resetInSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (record.count >= maxRequests) {
    return {
      success: false,
      allowed: false,
      remaining: 0,
      limit: maxRequests,
      resetTime: record.resetTime,
      resetInSeconds: Math.max(1, Math.ceil((record.resetTime - now) / 1000)),
    };
  }

  record.count += 1;
  return {
    success: true,
    allowed: true,
    remaining: Math.max(0, maxRequests - record.count),
    limit: maxRequests,
    resetTime: record.resetTime,
    resetInSeconds: Math.max(1, Math.ceil((record.resetTime - now) / 1000)),
  };
}

/**
 * Reset rate limit counter for a specific key
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

/**
 * Helper to extract client IP safely from Next.js / Node request headers
 */
export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}
