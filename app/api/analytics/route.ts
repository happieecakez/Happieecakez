import { NextRequest, NextResponse } from "next/server";
import { recordServerEvent } from "@/lib/analytics/events";
import {
  enforcePolicyRateLimit,
  createRateLimitExceededResponse,
} from "@/lib/security/rateLimit";
import { AnalyticsPostSchema, readBoundedJson } from "@/lib/security/schemas";

export async function POST(req: NextRequest) {
  // Enforce Distributed Rate Limiting: 60 events per minute per IP
  const rateCheck = await enforcePolicyRateLimit(req, "analytics");
  if (!rateCheck.success) {
    return createRateLimitExceededResponse(rateCheck);
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = AnalyticsPostSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid event payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const recorded = await recordServerEvent({
      eventName: data.eventName,
      productId: data.productId ?? null,
      offerId: data.offerId ?? null,
      page: data.page,
      source: data.source ?? null,
      metadata: data.metadata,
    });

    return NextResponse.json({ success: recorded });
  } catch {
    return NextResponse.json(
      { success: false, error: "Malformed payload" },
      { status: 400 }
    );
  }
}
