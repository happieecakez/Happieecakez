import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { updateAdminCategory, deleteAdminCategory } from "@/lib/data/adminStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import { CategoryUpdateSchema, ResourceIdSchema, readBoundedJson } from "@/lib/security/schemas";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsedId = ResourceIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = CategoryUpdateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const updated = await updateAdminCategory(parsedId.data, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "category_updated",
      resourceType: "category",
      resourceId: parsedId.data,
      details: { name: updated.name, active: updated.active },
    });

    return NextResponse.json({ success: true, category: updated });
  } catch (err) {
    console.error("[API Admin Categories PUT]", err);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const res = await deleteAdminCategory(id);
    if (!res.success) {
      return NextResponse.json({ error: res.error || "Cannot delete category" }, { status: 400 });
    }

    await recordAuditLog({
      action: "category_deleted",
      resourceType: "category",
      resourceId: id,
      details: { id },
    });

    return NextResponse.json({ success: true, message: "Category deleted" });
  } catch (err) {
    console.error("[API Admin Categories DELETE]", err);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}

