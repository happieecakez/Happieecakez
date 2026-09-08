import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/data/settingsStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    console.error("[API Settings GET]", err);
    return NextResponse.json(
      { success: false, message: "Failed to retrieve site settings." },
      { status: 500 }
    );
  }
}
