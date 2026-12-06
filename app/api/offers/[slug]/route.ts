import { NextRequest, NextResponse } from "next/server";
import { getOfferBySlug, getOfferStatus } from "@/lib/data/adminStore";
import { SlugParamSchema } from "@/lib/security/schemas";
import {
  enforcePolicyRateLimit,
  createRateLimitExceededResponse,
  buildRateLimitHeaders,
} from "@/lib/security/rateLimit";

export const revalidate = 30;

const PUBLIC_CDN_CACHE_HEADER = "public, s-maxage=30, stale-while-revalidate=300";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const rateCheck = await enforcePolicyRateLimit(req, "public_offer_detail");
  if (!rateCheck.success) {
    return createRateLimitExceededResponse(rateCheck);
  }

  const { slug } = await params;
  const parsedSlug = SlugParamSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return NextResponse.json({ error: "Invalid offer slug" }, { status: 400 });
  }

  const offer = await getOfferBySlug(parsedSlug.data);

  if (!offer) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  const status = getOfferStatus(offer);
  return NextResponse.json(
    { offer, status },
    {
      headers: {
        ...buildRateLimitHeaders(rateCheck),
        "Cache-Control": PUBLIC_CDN_CACHE_HEADER,
      },
    }
  );
}
