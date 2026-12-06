import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminProducts, createAdminProduct } from "@/lib/data/adminStore";
import { ProductInputSchema } from "@/lib/security/validation";
import { readBoundedJson } from "@/lib/security/schemas";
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
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = ProductInputSchema.safeParse(bodyResult.data);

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
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
