import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminMedia, checkMediaUsage } from "@/lib/data/mediaStore";
import { MediaUsage } from "@/types/media";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allMedia = await getAdminMedia();
  const usageMap: Record<string, MediaUsage[]> = {};

  for (const m of allMedia) {
    const usages = await checkMediaUsage(m.id);
    if (usages.length > 0) {
      usageMap[m.id] = usages;
    }
  }

  return NextResponse.json({ usageMap });
}
