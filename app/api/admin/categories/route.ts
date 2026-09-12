import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminCategories, createAdminCategory } from "@/lib/data/adminStore";
import { CategoryInputSchema } from "@/lib/security/validation";
import { recordAuditLog } from "@/lib/security/auditLog";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await getAdminCategories();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const parsed = CategoryInputSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const created = await createAdminCategory(parsed.data);

    await recordAuditLog({
      action: "category_created",
      resourceType: "category",
      resourceId: created.id,
      details: { name: created.name, slug: created.slug },
    });

    return NextResponse.json({ success: true, category: created }, { status: 201 });
  } catch (err) {
    console.error("[API Admin Categories POST]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to create category" }, { status: 500 });
  }
}

