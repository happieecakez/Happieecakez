import { NextRequest, NextResponse } from "next/server";
import { getOfferBySlug, getOfferStatus } from "@/lib/data/adminStore";

export const revalidate = 0;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const offer = await getOfferBySlug(slug);

  if (!offer) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  const status = getOfferStatus(offer);
  return NextResponse.json({ offer, status });
}
