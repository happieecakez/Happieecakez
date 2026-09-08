import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getHomepageData, updateHomepageData } from "@/lib/data/homepageStore";
import { recordAuditLog } from "@/lib/security/auditLog";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const homepage = await getHomepageData();
  return NextResponse.json({ homepage });
}

export async function PUT(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await updateHomepageData(body);

    await recordAuditLog({
      action: "homepage_updated",
      resourceType: "homepage",
      details: { sectionsCount: Object.keys(updated || {}).length },
    });

    // Promptly revalidate public storefront
    try {
      revalidatePath("/");
    } catch {
      // Ignored in non-server context
    }

    return NextResponse.json({
      success: true,
      message: "Homepage updated.",
      homepage: updated,
    });
  } catch (err) {
    console.error("[API Admin Homepage PUT]", err);
    return NextResponse.json(
      { success: false, message: "Unable to save changes. Please try again." },
      { status: 500 }
    );
  }
}
