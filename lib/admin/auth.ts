import { cookies } from "next/headers";
import { getSupabaseClient } from "@/lib/supabase/client";

export const ADMIN_COOKIE_NAME = "happiee_admin_session";
export const ADMIN_SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  email: string;
  role: "admin";
  iat: number;
  exp: number;
  jti: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function getSessionSecret(): string {
  return (process.env.SESSION_SECRET || "").trim();
}

function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
}

function getConfiguredAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || "").trim();
}

function getAllowedAdminEmails(): string[] {
  const list = new Set<string>();
  const primary = getConfiguredAdminEmail();
  if (primary) {
    list.add(primary);
  }
  const extra = process.env.ADMIN_ALLOWED_EMAILS || "";
  for (const entry of extra.split(",")) {
    const normalized = entry.toLowerCase().trim();
    if (normalized) {
      list.add(normalized);
    }
  }
  return Array.from(list);
}

/**
 * Constant-time string comparison to prevent timing attacks
 */
export function timingSafeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value: string): Uint8Array | null {
  if (!value || !/^[A-Za-z0-9\-_]+$/.test(value)) {
    return null;
  }
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string, usages: KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usages
  );
}

/**
 * Creates a signed, expiring HMAC-SHA256 admin session token (Web Crypto compatible).
 * Fails closed (returns null) if SESSION_SECRET is missing.
 */
export async function createAdminSessionToken(email: string): Promise<string | null> {
  const secret = getSessionSecret();
  const normalizedEmail = (email || "").toLowerCase().trim();
  if (!secret || !normalizedEmail) {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    email: normalizedEmail,
    role: "admin",
    iat: nowSeconds,
    exp: nowSeconds + ADMIN_SESSION_DURATION_SECONDS,
    jti: crypto.randomUUID(),
  };

  const encodedPayload = base64UrlEncode(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret, ["sign"]);
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, textEncoder.encode(encodedPayload));
  const encodedSignature = base64UrlEncode(new Uint8Array(signatureBuffer));

  return `${encodedPayload}.${encodedSignature}`;
}

/**
 * Verifies an HMAC-SHA256 admin session token, enforcing signature, expiry, and admin role.
 */
export async function verifyAdminSessionToken(
  token?: string | null
): Promise<{ valid: boolean; payload?: AdminSessionPayload }> {
  const secret = getSessionSecret();
  if (!secret || !token || typeof token !== "string") {
    return { valid: false };
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false };
  }

  const [encodedPayload, encodedSignature] = parts;
  const signatureBytes = base64UrlDecode(encodedSignature);
  const payloadBytes = base64UrlDecode(encodedPayload);
  if (!signatureBytes || !payloadBytes) {
    return { valid: false };
  }

  try {
    const key = await importHmacKey(secret, ["verify"]);
    const signatureValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as unknown as BufferSource,
      textEncoder.encode(encodedPayload)
    );
    if (!signatureValid) {
      return { valid: false };
    }

    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as Partial<AdminSessionPayload>;
    if (!parsed || typeof parsed !== "object") {
      return { valid: false };
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (
      typeof parsed.email !== "string" ||
      parsed.email.trim().length === 0 ||
      parsed.role !== "admin" ||
      typeof parsed.jti !== "string" ||
      parsed.jti.trim().length < 8 ||
      typeof parsed.iat !== "number" ||
      !Number.isFinite(parsed.iat) ||
      typeof parsed.exp !== "number" ||
      !Number.isFinite(parsed.exp) ||
      parsed.exp <= parsed.iat ||
      parsed.exp <= nowSeconds ||
      parsed.iat > nowSeconds + 60
    ) {
      return { valid: false };
    }

    return {
      valid: true,
      payload: {
        email: parsed.email.toLowerCase().trim(),
        role: "admin",
        iat: parsed.iat,
        exp: parsed.exp,
        jti: parsed.jti,
      },
    };
  } catch {
    return { valid: false };
  }
}

/**
 * Verifies admin credentials (Supabase Auth with trusted admin role/allowlist, or configured server credentials).
 * Fails closed when required server secrets are not configured.
 */
export async function verifyAdminCredentials(input: {
  email?: string | null;
  password?: string | null;
}): Promise<{ valid: boolean; email: string }> {
  const inputEmail = (input.email || "").toLowerCase().trim();
  const password = (input.password || "").trim();

  if (!inputEmail || !password) {
    return { valid: false, email: inputEmail };
  }

  // 1. Check Supabase Auth when email + password are provided
  const supabase = getSupabaseClient();
  if (supabase && inputEmail && input.password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: inputEmail,
        password: input.password,
      });

      if (!error && data?.user) {
        const userEmail = (data.user.email || "").toLowerCase().trim();
        const trustedRole = data.user.app_metadata?.role;
        const allowedEmails = getAllowedAdminEmails();
        const isAuthorizedAdmin =
          trustedRole === "admin" || (userEmail.length > 0 && allowedEmails.includes(userEmail));

        if (isAuthorizedAdmin && userEmail) {
          return { valid: true, email: userEmail };
        }

        // Authenticated in Supabase, but NOT authorized as admin (never trust user_metadata)
        return { valid: false, email: userEmail || inputEmail };
      }
    } catch {
      // Continue to configured server credential check
    }
  }

  // 2. Direct timing-safe verification against explicit server environment variables (no hardcoded defaults or passcode fallback)
  const configuredEmail = getConfiguredAdminEmail();
  const configuredPassword = getConfiguredAdminPassword();

  if (!configuredEmail || !configuredPassword) {
    return { valid: false, email: inputEmail };
  }

  if (timingSafeEqual(inputEmail, configuredEmail) && timingSafeEqual(password, configuredPassword)) {
    return { valid: true, email: configuredEmail };
  }

  return { valid: false, email: inputEmail };
}

/**
 * Validates session token
 */
export async function verifySessionToken(token?: string | null): Promise<boolean> {
  const result = await verifyAdminSessionToken(token);
  return result.valid;
}

/**
 * Server-side helper to check if current request has a valid admin session
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_COOKIE_NAME);
    if (!sessionCookie || !sessionCookie.value) return false;
    return await verifySessionToken(sessionCookie.value);
  } catch {
    return false;
  }
}

/**
 * Edge middleware helper to verify session from NextRequest cookies
 */
export async function verifyAdminSessionEdge(request: {
  cookies: { get: (name: string) => { value?: string } | undefined };
}): Promise<boolean> {
  try {
    const cookie = request.cookies.get(ADMIN_COOKIE_NAME);
    if (!cookie || !cookie.value) return false;
    return await verifySessionToken(cookie.value);
  } catch {
    return false;
  }
}
