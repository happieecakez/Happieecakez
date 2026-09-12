import { BUSINESS_CONFIG } from "@/config/business";
import { CreateEnquiryInput } from "@/types/enquiry";
import { trackClientEvent } from "@/lib/analytics/client";
import { AnalyticsEventName } from "@/types/analytics";

/**
 * Normalizes Indian phone numbers.
 * Accepts "9150045343", "+91 91500 45343", "09150045343", etc.
 * Normalizes to clean 10-digit number or international "+919150045343" without duplicating country code.
 */
export function normalizeIndianPhone(input: string): string {
  if (!input) return "";

  // Strip all non-numeric characters except leading +
  const cleaned = input.replace(/[^\d+]/g, "");

  // If starts with +91, remove +
  if (cleaned.startsWith("+91")) {
    return cleaned.slice(3).slice(-10);
  }
  // If starts with 91 and has 12 digits
  if (cleaned.startsWith("91") && cleaned.length === 12) {
    return cleaned.slice(2);
  }
  // If starts with 0 and has 11 digits
  if (cleaned.startsWith("0") && cleaned.length === 11) {
    return cleaned.slice(1);
  }

  return cleaned.slice(-10);
}

/**
 * Generates safely encoded WhatsApp Click-to-Chat URL
 */
export function generateWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${BUSINESS_CONFIG.phoneIntl}?text=${encoded}`;
}

/**
 * Safe browser opener for WhatsApp links with popup detection
 */
export function openWhatsApp(url: string): { success: boolean; fallbackNeeded: boolean } {
  if (typeof window === "undefined") {
    return { success: false, fallbackNeeded: true };
  }

  try {
    const newWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (!newWindow || newWindow.closed || typeof newWindow.closed === "undefined") {
      // Browser popup blocker triggered
      return { success: false, fallbackNeeded: true };
    }
    return { success: true, fallbackNeeded: false };
  } catch {
    return { success: false, fallbackNeeded: true };
  }
}

/**
 * Safe event tracker that never throws or blocks conversions
 */
export function trackWhatsAppClick(
  eventName: string,
  data?: Record<string, unknown>
): void {
  try {
    if (typeof window !== "undefined") {
      // Log to debug console in development
      if (process.env.NODE_ENV !== "production") {
        console.log(`[Analytics] ${eventName}:`, data);
      }
      // Dispatch custom DOM event for any attached analytics listeners
      window.dispatchEvent(
        new CustomEvent("happiee_analytics", {
          detail: { eventName, data, timestamp: new Date().toISOString() },
        })
      );

      // Record to server analytics table without blocking
      const eventSafe = eventName as AnalyticsEventName;
      trackClientEvent(eventSafe, {
        productId: data?.productId ? String(data.productId) : data?.product_name ? String(data.product_name) : undefined,
        offerId: data?.offerId ? String(data.offerId) : data?.offer_name ? String(data.offer_name) : undefined,
        source: data?.source ? String(data.source) : "whatsapp_button",
        metadata: data,
      });
    }
  } catch {
    // Failsafe: never break the business conversion
  }
}

/**
 * Sends a lead capture record to /api/enquiries.
 * Failsafe: if the network or Supabase fails, it will NOT throw.
 */
export async function submitEnquiryLead(
  input: CreateEnquiryInput
): Promise<{ success: boolean; id?: string }> {
  try {
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      return { success: false };
    }

    const data = await res.json();
    return { success: true, id: data.id };
  } catch {
    // Database or network failure must not block WhatsApp
    return { success: false };
  }
}
