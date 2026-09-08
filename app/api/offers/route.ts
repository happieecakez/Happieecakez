import { NextResponse } from "next/server";
import { getActiveOffers } from "@/lib/data/adminStore";

export const revalidate = 0;

export async function GET() {
  const offers = await getActiveOffers();
  return NextResponse.json({ offers });
}
