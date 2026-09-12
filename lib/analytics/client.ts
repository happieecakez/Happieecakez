import { AnalyticsEventName } from "@/types/analytics";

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
