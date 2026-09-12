import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getAdminProductById,
  updateAdminProduct,
  deleteAdminProduct,
} from "@/lib/data/adminStore";
import { recordAuditLog } from "@/lib/security/auditLog";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const product = await getAdminProductById(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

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
    const updated = await updateAdminProduct(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "product_updated",
      resourceType: "product",
      resourceId: id,
      details: { name: updated.name, active: updated.active },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    console.error("[API Admin Products PUT]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to update product" }, { status: 500 });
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
    const existing = await getAdminProductById(id);
    await deleteAdminProduct(id);

    await recordAuditLog({
      action: "product_deleted",
      resourceType: "product",
      resourceId: id,
      details: { name: existing?.name || id },
    });

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (err) {
    console.error("[API Admin Products DELETE]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to delete product" }, { status: 500 });
  }
}

