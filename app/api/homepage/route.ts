import { NextResponse } from "next/server";
import { getHomepageData } from "@/lib/data/homepageStore";

export async function GET() {
  const homepage = await getHomepageData();
  return NextResponse.json({ homepage });
}
