import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminProducts, createAdminProduct } from "@/lib/data/adminStore";
import { ProductInputSchema } from "@/lib/security/validation";
import { recordAuditLog } from "@/lib/security/auditLog";
import { Product, ProductCategory } from "@/types/product";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await getAdminProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const parsed = ProductInputSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const payload: Partial<Product> = {
      ...parsed.data,
      category: (parsed.data.category as ProductCategory) || undefined,
    };

    const created = await createAdminProduct(payload);

    await recordAuditLog({
      action: "product_created",
      resourceType: "product",
      resourceId: created.id,
      details: { name: created.name, slug: created.slug },
    });

    return NextResponse.json({ success: true, product: created }, { status: 201 });
  } catch (err) {
    console.error("[API Admin Products POST]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to create product" }, { status: 500 });
  }
}
