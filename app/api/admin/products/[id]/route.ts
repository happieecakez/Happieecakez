import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getAdminProductById,
  updateAdminProduct,
  deleteAdminProduct,
} from "@/lib/data/adminStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import { ProductUpdateSchema, ResourceIdSchema, readBoundedJson } from "@/lib/security/schemas";
import { Product, ProductCategory } from "@/types/product";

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
  const parsedId = ResourceIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = ProductUpdateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const { category: rawCategory, ...rest } = parsed.data;
    const payload: Partial<Product> = {
      ...rest,
      ...(rawCategory !== undefined
        ? { category: rawCategory as ProductCategory }
        : {}),
    };

    const updated = await updateAdminProduct(parsedId.data, payload);
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "product_updated",
      resourceType: "product",
      resourceId: parsedId.data,
      details: { name: updated.name, active: updated.active },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    console.error("[API Admin Products PUT]", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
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
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}

