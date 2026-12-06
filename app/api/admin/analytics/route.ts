import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getDashboardAnalytics } from "@/lib/data/analyticsStore";
import { DateRangePreset } from "@/types/analytics";
import { AnalyticsQuerySchema } from "@/lib/security/schemas";

export async function GET(req: NextRequest) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const parsedQuery = AnalyticsQuerySchema.safeParse({
    preset: searchParams.get("preset") || undefined,
    startDate: searchParams.get("startDate") || undefined,
    endDate: searchParams.get("endDate") || undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: "Invalid analytics query parameters", errors: parsedQuery.error.format() },
      { status: 400 }
    );
  }

  const { preset, startDate, endDate } = parsedQuery.data;

  try {
    const data = await getDashboardAnalytics({
      preset: preset as DateRangePreset,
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
