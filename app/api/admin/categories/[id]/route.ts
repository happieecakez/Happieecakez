import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { updateAdminCategory, deleteAdminCategory } from "@/lib/data/adminStore";
import { recordAuditLog } from "@/lib/security/auditLog";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await updateAdminCategory(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "category_updated",
      resourceType: "category",
      resourceId: id,
      details: { name: updated.name, active: updated.active },
    });

    return NextResponse.json({ success: true, category: updated });
  } catch (err) {
    console.error("[API Admin Categories PUT]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to update category" }, { status: 500 });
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
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to delete category" }, { status: 500 });
  }
}

