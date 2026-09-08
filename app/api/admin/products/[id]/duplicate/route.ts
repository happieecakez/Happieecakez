import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { duplicateAdminProduct } from "@/lib/data/adminStore";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const duplicated = await duplicateAdminProduct(id);
    if (!duplicated) {
      return NextResponse.json({ error: "Source product not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Product duplicated as draft (inactive)",
      product: duplicated,
    });
  } catch (err) {
    console.error("[API Admin Products Duplicate POST]", err);
    return NextResponse.json({ error: "Failed to duplicate product" }, { status: 500 });
  }
}
