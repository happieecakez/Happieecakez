import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { duplicateAdminOffer } from "@/lib/data/adminStore";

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
    const duplicated = await duplicateAdminOffer(id);
    if (!duplicated) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Offer duplicated as draft (inactive)",
        offer: duplicated,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API Admin Offers Duplicate POST]", err);
    return NextResponse.json({ error: "Failed to duplicate offer" }, { status: 500 });
  }
}
