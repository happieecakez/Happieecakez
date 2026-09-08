import { cookies } from "next/headers";
import { getSupabaseClient } from "@/lib/supabase/client";

export const ADMIN_COOKIE_NAME = "happiee_admin_session";

// Secret configurations
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@happiee-cakez.com").toLowerCase().trim();
const ADMIN_PASSCODE = process.env.ADMIN_SECRET_PASSCODE || "happiee2026";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ADMIN_PASSCODE;
const SESSION_SECRET = process.env.SESSION_SECRET || "happiee_cakez_secret_salt_2026";

/**
 * Constant-time string comparison to prevent timing attacks
 */
export function timingSafeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Creates a deterministic SHA-256 session token using standard Web Crypto
 */
async function generateSha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Generates expected session token
 */
export async function getExpectedSessionToken(email: string = ADMIN_EMAIL): Promise<string> {
  const seed = `${SESSION_SECRET}:${email}:${ADMIN_PASSWORD}`;
  return generateSha256(seed);
}

/**
 * Verifies admin credentials (Email + Password, or standalone Passcode)
 */
export async function verifyAdminCredentials(input: {
  email?: string | null;
  password?: string | null;
  passcode?: string | null;
}): Promise<{ valid: boolean; email: string }> {
  const email = (input.email || ADMIN_EMAIL).toLowerCase().trim();
  const password = input.password || input.passcode || "";

  if (!password) {
    return { valid: false, email };
  }

  // 1. Check Supabase Auth if available
  const supabase = getSupabaseClient();
  if (supabase && input.email && input.password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: input.email,
        password: input.password,
      });
      if (!error && data?.user) {
        return { valid: true, email: data.user.email || email };
      }
    } catch {
      // Fallback to local admin verification
    }
  }

  // 2. Direct timing-safe verification
  const isEmailMatch = timingSafeEqual(email, ADMIN_EMAIL);
  const isPassMatch =
    timingSafeEqual(password, ADMIN_PASSWORD) ||
    timingSafeEqual(password, ADMIN_PASSCODE);

  if (isEmailMatch && isPassMatch) {
    return { valid: true, email };
  }

  // Also allow passcode-only login for backward compatibility
  if (!input.email && isPassMatch) {
    return { valid: true, email: ADMIN_EMAIL };
  }

  return { valid: false, email };
}

/**
 * Backward-compatible passcode verifier
 */
export function verifyAdminPasscode(passcode: string): boolean {
  if (!passcode) return false;
  return timingSafeEqual(passcode.trim(), ADMIN_PASSCODE);
}

/**
 * Validates session token
 */
export async function verifySessionToken(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const expectedToken = await getExpectedSessionToken();
  return timingSafeEqual(token, expectedToken);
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
export async function verifyAdminSessionEdge(request: { cookies: { get: (name: string) => { value?: string } | undefined } }): Promise<boolean> {
  try {
    const cookie = request.cookies.get(ADMIN_COOKIE_NAME);
    if (!cookie || !cookie.value) return false;
    return await verifySessionToken(cookie.value);
  } catch {
    return false;
  }
}
