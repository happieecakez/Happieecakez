import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/data/settingsStore";
import {
  enforcePolicyRateLimit,
  createRateLimitExceededResponse,
  buildRateLimitHeaders,
} from "@/lib/security/rateLimit";

export const revalidate = 30;

const PUBLIC_CDN_CACHE_HEADER = "public, s-maxage=30, stale-while-revalidate=300";

export async function GET(req: NextRequest) {
  const rateCheck = await enforcePolicyRateLimit(req, "public_settings");
  if (!rateCheck.success) {
    return createRateLimitExceededResponse(rateCheck);
  }

  try {
    const settings = await getSiteSettings();
    return NextResponse.json(
      { success: true, settings },
      {
        headers: {
          ...buildRateLimitHeaders(rateCheck),
          "Cache-Control": PUBLIC_CDN_CACHE_HEADER,
        },
      }
    );
  } catch (err) {
    console.error("[API Settings GET]", err);
    return NextResponse.json(
      { success: false, message: "Failed to retrieve site settings." },
      { status: 500 }
    );
  }
}
