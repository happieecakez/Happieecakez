import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getAdminMediaById,
  updateAdminMedia,
  deleteAdminMedia,
  checkMediaUsage,
} from "@/lib/data/mediaStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import { MediaUpdateSchema, ResourceIdSchema, readBoundedJson } from "@/lib/security/schemas";
import { sanitizeString } from "@/lib/security/validation";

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
  const parsedId = ResourceIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = MediaUpdateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await updateAdminMedia(parsedId.data, {
      altText: data.altText !== undefined ? sanitizeString(data.altText) : undefined,
      title: data.title !== undefined ? sanitizeString(data.title) : undefined,
      category: data.category,
    });

    if (!updated) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "media_updated",
      resourceType: "media",
      resourceId: parsedId.data,
      details: { title: data.title, category: data.category },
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
