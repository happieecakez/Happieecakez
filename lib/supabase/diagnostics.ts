/**
 * Diagnostic utilities for Supabase connectivity and error handling.
 */

export interface SupabaseErrorLike {
  name?: string;
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
  cause?: unknown;
}

export type SupabaseErrorCategory =
  | "dns"
  | "timeout"
  | "abort"
  | "network"
  | "database";

function collectErrorText(err: unknown): { name: string; code: string; text: string } {
  if (!err || typeof err !== "object") {
    return { name: "", code: "", text: String(err ?? "").toLowerCase() };
  }
  const obj = err as SupabaseErrorLike;
  const cause =
    obj.cause && typeof obj.cause === "object"
      ? (obj.cause as SupabaseErrorLike)
      : undefined;

  const name = String(obj.name || cause?.name || "");
  const code = String(obj.code || cause?.code || "").toLowerCase();
  const text = [obj.message, obj.details, cause?.message, cause?.code]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return { name, code, text };
}

/**
 * Classifies a Supabase/fetch error into DNS, timeout, caller abort, general network, or database error.
 */
export function classifySupabaseError(err: unknown): SupabaseErrorCategory {
  if (!err) return "database";
  const { name, code, text } = collectErrorText(err);

  if (
    code === "enotfound" ||
    code === "eai_again" ||
    text.includes("enotfound") ||
    text.includes("eai_again") ||
    text.includes("getaddrinfo")
  ) {
    return "dns";
  }

  if (
    name === "TimeoutError" ||
    code === "etimedout" ||
    code === "und_err_connect_timeout" ||
    text.includes("etimedout") ||
    text.includes("und_err_connect_timeout") ||
    text.includes("timed out")
  ) {
    return "timeout";
  }

  if (name === "AbortError" || text.includes("aborted")) {
    return "abort";
  }

  if (
    code === "econnrefused" ||
    code === "econnreset" ||
    text.includes("fetch failed") ||
    text.includes("econnrefused") ||
    text.includes("econnreset") ||
    text.includes("networkerror")
  ) {
    return "network";
  }

  return "database";
}

/**
 * Detects whether an error returned by Supabase or thrown by fetch is a
 * network/connectivity failure (DNS, timeout, or connection error).
 */
export function isSupabaseNetworkError(err: unknown): boolean {
  const category = classifySupabaseError(err);
  return category === "dns" || category === "timeout" || category === "network";
}

/**
 * Extracts the Supabase project reference/subdomain from a given URL.
 */
export function extractSupabaseProjectRef(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname; // e.g. "bgmhisjtnizixefdpzga.supabase.co"
    const match = host.match(/^([a-z0-9-]+)\.supabase\.co$/);
    return match ? match[1] : host;
  } catch {
    return null;
  }
}

/**
 * Logs a structured error message to console.error, distinguishing between
 * network/infrastructure unreachable issues (like paused free-tier projects)
 * and database/RLS schema errors.
 */
export function logSupabaseError(context: string, error: unknown, targetUrl?: string): void {
  const err = error as SupabaseErrorLike;
  const rawMsg = err?.message || String(error);
  const category = classifySupabaseError(error);

  const url = targetUrl || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const projectRef = extractSupabaseProjectRef(url);
  const hostLabel = projectRef ? `${projectRef}.supabase.co` : "configured host";

  if (category === "dns") {
    const dashboardLink = projectRef
      ? `https://supabase.com/dashboard/project/${projectRef}`
      : "https://supabase.com/dashboard";

    console.error(
      `[${context}] Supabase DNS error: "${rawMsg}"\n` +
      `  → Diagnostic: DNS resolution failed for "${hostLabel}".\n` +
      `  → Likely cause: Network DNS issue or free-tier Supabase project paused after inactivity.\n` +
      `  → Remediation: Verify local DNS and check ${dashboardLink}.`
    );
  } else if (category === "timeout") {
    console.error(
      `[${context}] Supabase timeout error: "${rawMsg}"\n` +
      `  → Diagnostic: Request to "${hostLabel}" exceeded the server fetch timeout (event-loop contention or slow upstream response).`
    );
  } else if (category === "abort") {
    console.error(
      `[${context}] Supabase request cancelled: "${rawMsg}"\n` +
      `  → Diagnostic: Request to "${hostLabel}" was aborted by the caller or request lifecycle (not a DNS failure).`
    );
  } else if (category === "network") {
    console.error(
      `[${context}] Supabase network error: "${rawMsg}"\n` +
      `  → Diagnostic: Network connection to "${hostLabel}" failed.`
    );
  } else {
    const codePart = err?.code ? ` [Code: ${err.code}]` : "";
    const hintPart = err?.hint ? ` (Hint: ${err.hint})` : "";
    const detailsPart = err?.details ? ` (Details: ${err.details})` : "";
    console.error(`[${context}] Supabase error:${codePart} "${rawMsg}"${hintPart}${detailsPart}`);
  }
}
