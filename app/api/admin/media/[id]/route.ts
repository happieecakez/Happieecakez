import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getAdminMediaById,
  updateAdminMedia,
  deleteAdminMedia,
  checkMediaUsage,
} from "@/lib/data/mediaStore";
import { recordAuditLog } from "@/lib/security/auditLog";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const media = await getAdminMediaById(id);
  if (!media) {
    return NextResponse.json({ error: "Media item not found" }, { status: 404 });
  }

  const inUseBy = await checkMediaUsage(media.id);
  return NextResponse.json({ media, inUseBy });
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await updateAdminMedia(id, {
      altText: body.altText,
      title: body.title,
      category: body.category,
    });

    if (!updated) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "media_updated",
      resourceType: "media",
      resourceId: id,
      details: { title: body.title, category: body.category },
    });

    return NextResponse.json({ success: true, media: updated });
  } catch (err) {
    console.error("[API Admin Media PUT]", err);
    return NextResponse.json({ error: "Failed to update media item" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const force = searchParams.get("force") === "true";

  const result = await deleteAdminMedia(id, force);
  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        error: result.error,
        inUseBy: result.inUseBy,
      },
      { status: 409 }
    );
  }

  await recordAuditLog({
    action: "media_deleted",
    resourceType: "media",
    resourceId: id,
    details: { force },
  });

  return NextResponse.json({ success: true, message: "Media deleted successfully." });
}
