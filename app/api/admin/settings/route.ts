import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getSiteSettingsUncached, updateSiteSettings } from "@/lib/data/settingsStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import { SiteSettingsUpdateSchema, readBoundedJson } from "@/lib/security/schemas";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await getSiteSettingsUncached();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, message: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = SiteSettingsUpdateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid site settings payload.", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const updated = await updateSiteSettings(parsed.data);

    await recordAuditLog({
      action: "settings_updated",
      resourceType: "settings",
      details: { brandName: updated.brandName },
    });

    try {
      revalidateTag("site-settings");
      revalidatePath("/", "layout");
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
