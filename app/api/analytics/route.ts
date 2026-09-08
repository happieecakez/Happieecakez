import { NextRequest, NextResponse } from "next/server";
import { recordServerEvent } from "@/lib/analytics/events";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateLimitKey = `analytics:${clientIp}`;

  // Enforce Rate Limiting: 60 events per minute per IP
  const rateCheck = checkRateLimit(rateLimitKey, 60, 60 * 1000);
  if (!rateCheck.success) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded" },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil((rateCheck.resetTime - Date.now()) / 1000).toString(),
          "X-RateLimit-Limit": rateCheck.limit.toString(),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const rawBody = await req.json();
    if (!rawBody || typeof rawBody !== "object" || !rawBody.eventName) {
      return NextResponse.json(
        { success: false, error: "Invalid event payload" },
        { status: 400 }
      );
    }

    const recorded = await recordServerEvent({
      eventName: String(rawBody.eventName),
      productId: rawBody.productId ? String(rawBody.productId) : null,
      offerId: rawBody.offerId ? String(rawBody.offerId) : null,
      page: rawBody.page ? String(rawBody.page) : "/",
      source: rawBody.source ? String(rawBody.source) : null,
      metadata: typeof rawBody.metadata === "object" ? rawBody.metadata : undefined,
    });

    return NextResponse.json({ success: recorded });
  } catch {
    return NextResponse.json(
      { success: false, error: "Malformed payload" },
      { status: 400 }
    );
  }
}
