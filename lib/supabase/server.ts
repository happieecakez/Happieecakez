import { createClient, SupabaseClient } from "@supabase/supabase-js";

let serverClient: SupabaseClient | null = null;

function sanitizeEnv(val?: string | null): string {
  if (!val) return "";
  return val
    .trim()
    .replace(/^["']|["']$/g, "") // strip leading/trailing quotes
    .replace(/\/+$/, "");        // strip trailing slashes
}

export function getSupabaseServerUrl(): string {
  return sanitizeEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  );
}

export function getSupabaseServerKey(): string {
  const serviceKey = sanitizeEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (serviceKey) {
    return serviceKey;
  }

  // Never fall back to the public anon key for privileged server operations in production.
  if (process.env.NODE_ENV === "production") {
    return "";
  }

  const anonKey = sanitizeEnv(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY
  );
  return anonKey;
}

const DEFAULT_SERVER_TIMEOUT_MS = 8000;

function getSupabaseServerTimeoutMs(): number {
  const raw = process.env.SUPABASE_FETCH_TIMEOUT_MS;
  if (!raw) return DEFAULT_SERVER_TIMEOUT_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_SERVER_TIMEOUT_MS;
}

/**
 * Creates a fetch wrapper with a configurable timeout while preserving
 * caller-supplied init options and AbortSignal cancellation.
 */
export function createServerFetch(
  timeoutMs: number = getSupabaseServerTimeoutMs()
): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const externalSignal = init?.signal;

    const onExternalAbort = () => {
      controller.abort(
        externalSignal?.reason ??
          new DOMException("The operation was aborted.", "AbortError")
      );
    };

    if (externalSignal) {
      if (externalSignal.aborted) {
        onExternalAbort();
        return fetch(input, { ...init, signal: controller.signal });
      }
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }

    const timeoutId = setTimeout(() => {
      controller.abort(
        new DOMException(
          `Supabase request timed out after ${timeoutMs}ms`,
          "TimeoutError"
        )
      );
    }, timeoutMs);

    return fetch(input, { ...init, signal: controller.signal }).finally(() => {
      clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    });
  };
}

/**
 * Server-only Supabase client equipped with the service_role key (or anon fallback).
 * This client bypasses RLS for administrative server actions and route handlers,
 * while keeping secrets strictly shielded from the browser.
 * 
 * NEVER import this file into client components ('use client').
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  if (serverClient) return serverClient;

  const url = getSupabaseServerUrl();
  const keyToUse = getSupabaseServerKey();

  if (!url) {
    console.warn("[Supabase Server] Neither NEXT_PUBLIC_SUPABASE_URL nor SUPABASE_URL is configured.");
    return null;
  }

  if (!keyToUse) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[Supabase Server] Configuration error: SUPABASE_SERVICE_ROLE_KEY is required in production. Refusing to fall back to anon key."
      );
    } else {
      console.warn(
        "[Supabase Server] Neither SUPABASE_SERVICE_ROLE_KEY nor NEXT_PUBLIC_SUPABASE_ANON_KEY is configured."
      );
    }
    return null;
  }

  try {
    const serverFetch = createServerFetch();

    serverClient = createClient(url, keyToUse, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: serverFetch,
      },
    });
    return serverClient;
  } catch (err) {
    console.error("[Supabase Server] Failed to initialize client:", err);
    return null;
  }
}
