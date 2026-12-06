import { NextRequest, NextResponse } from "next/server";
import { getHomepageData } from "@/lib/data/homepageStore";
import {
  enforcePolicyRateLimit,
  createRateLimitExceededResponse,
  buildRateLimitHeaders,
} from "@/lib/security/rateLimit";

export const revalidate = 30;

const PUBLIC_CDN_CACHE_HEADER = "public, s-maxage=30, stale-while-revalidate=300";

export async function GET(req: NextRequest) {
  const rateCheck = await enforcePolicyRateLimit(req, "public_homepage");
  if (!rateCheck.success) {
    return createRateLimitExceededResponse(rateCheck);
  }

  const homepage = await getHomepageData();
  return NextResponse.json(
    { homepage },
    {
      headers: {
        ...buildRateLimitHeaders(rateCheck),
        "Cache-Control": PUBLIC_CDN_CACHE_HEADER,
      },
    }
  );
}
