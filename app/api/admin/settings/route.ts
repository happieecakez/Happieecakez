import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getSiteSettings, updateSiteSettings } from "@/lib/data/settingsStore";
import { recordAuditLog } from "@/lib/security/auditLog";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await updateSiteSettings(body);

    await recordAuditLog({
      action: "settings_updated",
      resourceType: "settings",
      details: { brandName: updated.brandName },
    });

    try {
      revalidatePath("/");
      revalidatePath("/admin/settings");
    } catch {
      // Ignored in non-server context
    }

    return NextResponse.json({
      success: true,
      message: "Settings saved successfully.",
      settings: updated,
    });
  } catch (err) {
    console.error("[API Admin Settings PUT]", err);
    return NextResponse.json(
      { success: false, message: "Failed to update site settings." },
      { status: 500 }
    );
  }
}
