import { createClient, SupabaseClient } from "@supabase/supabase-js";

let serverClient: SupabaseClient | null = null;

/**
 * Server-only Supabase client equipped with the service_role key.
 * This client bypasses RLS for legitimate administrative server actions
 * and route handlers, while keeping secrets strictly shielded from the browser.
 * 
 * NEVER import this file into client components ('use client').
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  if (serverClient) return serverClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    console.warn("[Supabase Server] NEXT_PUBLIC_SUPABASE_URL is not set.");
    return null;
  }

  const keyToUse = serviceKey || anonKey;
  if (!keyToUse) {
    console.warn("[Supabase Server] Neither SUPABASE_SERVICE_ROLE_KEY nor NEXT_PUBLIC_SUPABASE_ANON_KEY is set.");
    return null;
  }

  try {
    serverClient = createClient(url, keyToUse, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return serverClient;
  } catch (err) {
    console.error("[Supabase Server] Failed to initialize client:", err);
    return null;
  }
}
