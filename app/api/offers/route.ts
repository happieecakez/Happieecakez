import { NextRequest, NextResponse } from "next/server";
import { getActiveOffers } from "@/lib/data/adminStore";
import {
  enforcePolicyRateLimit,
  createRateLimitExceededResponse,
  buildRateLimitHeaders,
} from "@/lib/security/rateLimit";

export const revalidate = 30;

const PUBLIC_CDN_CACHE_HEADER = "public, s-maxage=30, stale-while-revalidate=300";

export async function GET(req: NextRequest) {
  const rateCheck = await enforcePolicyRateLimit(req, "public_offers");
  if (!rateCheck.success) {
    return createRateLimitExceededResponse(rateCheck);
  }

  const offers = await getActiveOffers();
  return NextResponse.json(
    { offers },
    {
      headers: {
        ...buildRateLimitHeaders(rateCheck),
        "Cache-Control": PUBLIC_CDN_CACHE_HEADER,
      },
    }
  );
}
