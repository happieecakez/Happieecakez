import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getHomepageData, updateHomepageData } from "@/lib/data/homepageStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import {
  HomepageUpdateSchema,
  HOMEPAGE_MAX_JSON_BYTES,
  readBoundedJson,
} from "@/lib/security/schemas";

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
    const bodyResult = await readBoundedJson(req, HOMEPAGE_MAX_JSON_BYTES);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, message: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = HomepageUpdateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid homepage payload.", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const updated = await updateHomepageData(parsed.data);

    await recordAuditLog({
      action: "homepage_updated",
      resourceType: "homepage",
      details: { sectionsCount: Object.keys(updated || {}).length },
    });

    // Promptly revalidate public storefront
    try {
      revalidateTag("homepage-settings");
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
