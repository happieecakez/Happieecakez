import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminEnquiryById, updateAdminEnquiryStatus } from "@/lib/data/adminStore";
import { EnquiryStatus } from "@/types/enquiry";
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
  try {
    const body = await req.json();
    const { status, admin_notes } = body;

    const validStatuses: EnquiryStatus[] = [
      "new",
      "contacted",
      "interested",
      "confirmed",
      "completed",
      "cancelled",
    ];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const success = await updateAdminEnquiryStatus(
      id,
      status as EnquiryStatus,
      admin_notes
    );

    if (!success) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    const updatedEnquiry = await getAdminEnquiryById(id);

    await recordAuditLog({
      action: "enquiry_status_updated",
      resourceType: "enquiry",
      resourceId: id,
      details: { status },
    });

    return NextResponse.json({ success: true, enquiry: updatedEnquiry });
  } catch (err) {
    console.error("[API Admin Enquiries PUT]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to update enquiry" }, { status: 500 });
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
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to delete enquiry" }, { status: 500 });
  }
}
