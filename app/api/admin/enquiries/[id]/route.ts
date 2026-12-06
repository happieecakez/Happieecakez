import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminEnquiryById, updateAdminEnquiryStatus } from "@/lib/data/adminStore";
import { EnquiryStatus } from "@/types/enquiry";
import { recordAuditLog } from "@/lib/security/auditLog";
import { EnquiryUpdateSchema, ResourceIdSchema, readBoundedJson } from "@/lib/security/schemas";
import { sanitizeString } from "@/lib/security/validation";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const enquiry = await getAdminEnquiryById(id);
  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  return NextResponse.json({ enquiry });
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
    return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = EnquiryUpdateSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const { status, admin_notes } = parsed.data;
    const cleanNotes =
      admin_notes !== undefined && admin_notes !== null
        ? sanitizeString(admin_notes)
        : undefined;

    const success = await updateAdminEnquiryStatus(
      parsedId.data,
      status as EnquiryStatus,
      cleanNotes
    );

    if (!success) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    const updatedEnquiry = await getAdminEnquiryById(parsedId.data);

    await recordAuditLog({
      action: "enquiry_status_updated",
      resourceType: "enquiry",
      resourceId: parsedId.data,
      details: { status },
    });

    return NextResponse.json({ success: true, enquiry: updatedEnquiry });
  } catch (err) {
    console.error("[API Admin Enquiries PUT]", err);
    return NextResponse.json({ error: "Failed to update enquiry" }, { status: 500 });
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
    const { deleteAdminEnquiry } = await import("@/lib/data/adminStore");
    await deleteAdminEnquiry(id);

    await recordAuditLog({
      action: "enquiry_deleted",
      resourceType: "enquiry",
      resourceId: id,
      details: { id },
    });

    return NextResponse.json({ success: true, message: "Enquiry deleted successfully" });
  } catch (err) {
    console.error("[API Admin Enquiries DELETE]", err);
    return NextResponse.json({ error: "Failed to delete enquiry" }, { status: 500 });
  }
}
