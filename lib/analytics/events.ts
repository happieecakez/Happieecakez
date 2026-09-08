import { AnalyticsEvent, AnalyticsEventName } from "@/types/analytics";
import { getSupabaseClient } from "@/lib/supabase/client";

// In-memory fallback analytics event store
const memoryEvents: AnalyticsEvent[] = [];

const ALLOWED_EVENTS: Set<AnalyticsEventName> = new Set([
  "page_view",
  "view_product",
  "click_whatsapp",
  "whatsapp_product_click",
  "whatsapp_customization_click",
  "whatsapp_offer_click",
  "whatsapp_general_click",
  "start_customization",
  "complete_customization",
  "customizer_open",
  "customizer_flavour_selected",
  "customizer_topping_selected",
  "customizer_preview_requested",
  "customizer_preview_success",
  "customizer_preview_failed",
  "customizer_whatsapp_clicked",
  "offer_click",
  "offer_whatsapp",
]);

// Sensitive keys that must NEVER be stored in analytics metadata
const FORBIDDEN_METADATA_KEYS = new Set([
  "phone",
  "phone_number",
  "email",
  "customer_email",
  "message",
  "customer_message",
  "notes",
  "admin_notes",
  "password",
  "token",
]);

export function sanitizeMetadata(raw?: Record<string, unknown>): Record<string, unknown> {
  if (!raw || typeof raw !== "object") return {};
  const clean: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(raw)) {
    const keyLower = k.toLowerCase();
    if (FORBIDDEN_METADATA_KEYS.has(keyLower)) continue;
    if (typeof v === "string" && v.length > 200) {
      clean[k] = v.slice(0, 200);
    } else if (typeof v === "number" || typeof v === "boolean" || typeof v === "string") {
      clean[k] = v;
    }
  }
  return clean;
}

/**
 * Server-side helper to record an analytics event
 */
export async function recordServerEvent(params: {
  eventName: string;
  productId?: string | null;
  offerId?: string | null;
  page?: string;
  source?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<boolean> {
  if (!ALLOWED_EVENTS.has(params.eventName as AnalyticsEventName)) {
    return false;
  }

  const cleanEvent: AnalyticsEvent = {
    id: crypto.randomUUID(),
    event_name: params.eventName as AnalyticsEventName,
    product_id: params.productId || null,
    offer_id: params.offerId || null,
    page: params.page ? params.page.slice(0, 255) : "/",
    source: params.source ? params.source.slice(0, 100) : null,
    metadata_safe: sanitizeMetadata(params.metadata),
    created_at: new Date().toISOString(),
  };

  // 1. Keep in memory for fast aggregation / dev fallback
  memoryEvents.unshift(cleanEvent);
  if (memoryEvents.length > 2000) {
    memoryEvents.pop();
  }

  // 2. Persist to Supabase if configured
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from("analytics_events").insert({
        id: cleanEvent.id,
        event_name: cleanEvent.event_name,
        product_id: cleanEvent.product_id,
        offer_id: cleanEvent.offer_id,
        page: cleanEvent.page,
        source: cleanEvent.source,
        metadata_safe: cleanEvent.metadata_safe,
        created_at: cleanEvent.created_at,
      });
    } catch {
      // Non-blocking fallback
    }
  }

  return true;
}

/**
 * Client-side helper to record non-blocking analytics events
 */
export function trackClientEvent(
  eventName: AnalyticsEventName,
  payload?: {
    productId?: string;
    offerId?: string;
    source?: string;
    metadata?: Record<string, unknown>;
  }
): void {
  if (typeof window === "undefined") return;

  try {
    const body = JSON.stringify({
      eventName,
      productId: payload?.productId,
      offerId: payload?.offerId,
      page: window.location.pathname,
      source: payload?.source,
      metadata: payload?.metadata,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics", blob);
    } else {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-blocking
  }
}

/**
 * Admin helper to get events
 */
export async function getRecentAnalyticsEvents(limit: number = 1000): Promise<AnalyticsEvent[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("analytics_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (!error && data) {
        return data;
      }
    } catch {}
  }

  return memoryEvents.slice(0, limit);
}
