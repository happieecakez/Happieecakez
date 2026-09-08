import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getDashboardAnalytics } from "@/lib/data/analyticsStore";
import { DateRangePreset } from "@/types/analytics";

export async function GET(req: NextRequest) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const preset = (searchParams.get("preset") as DateRangePreset) || "last_30_days";
  const startDate = searchParams.get("startDate") || undefined;
  const endDate = searchParams.get("endDate") || undefined;

  try {
    const data = await getDashboardAnalytics({
      preset,
      startDate,
      endDate,
    });

    return NextResponse.json(data);
  } catch (err) {
    console.error("[Admin Analytics API] Error:", err);
    return NextResponse.json(
      { error: "Failed to generate analytics" },
      { status: 500 }
    );
  }
}
