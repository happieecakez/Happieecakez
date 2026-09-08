import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminEnquiries } from "@/lib/data/adminStore";
import { Enquiry } from "@/types/enquiry";
import { recordAuditLog } from "@/lib/security/auditLog";
import { getClientIp } from "@/lib/security/rateLimit";

/**
 * Escapes text for safe CSV export and mitigates formula injection
 */
function sanitizeCsvCell(val: unknown): string {
  if (val === null || val === undefined) return '""';
  let str = String(val).trim();

  // Formula injection mitigation: prepend single quote if starting with risky chars
  const riskyChars = ["=", "+", "-", "@", "\t", "\r"];
  if (riskyChars.some((char) => str.startsWith(char))) {
    str = `'${str}`;
  }

  // Escape quotes
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET(req: NextRequest) {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const clientIp = getClientIp(req);
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get("status") || "all";
  const typeFilter = searchParams.get("type") || "all";
  const searchQuery = (searchParams.get("search") || "").toLowerCase().trim();

  try {
    const allEnquiries = await getAdminEnquiries();

    // Apply active filters
    const filtered = allEnquiries.filter((item: Enquiry) => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesType = typeFilter === "all" || item.enquiry_type === typeFilter;
      const matchesSearch =
        searchQuery === "" ||
        (item.customer_name && item.customer_name.toLowerCase().includes(searchQuery)) ||
        (item.phone && item.phone.includes(searchQuery)) ||
        (item.email && item.email.toLowerCase().includes(searchQuery)) ||
        (item.message && item.message.toLowerCase().includes(searchQuery)) ||
        (item.product_name && item.product_name.toLowerCase().includes(searchQuery));

      return matchesStatus && matchesType && matchesSearch;
    });

    // Record security audit log for export
    await recordAuditLog({
      action: "enquiries_csv_exported",
      resourceType: "enquiries",
      details: {
        exportedCount: filtered.length,
        statusFilter,
        typeFilter,
        searchQuery: searchQuery ? "[FILTERED]" : "none",
      },
      actor: "admin",
      ip: clientIp,
    });

    // Generate CSV Header & Rows
    const headers = [
      "Enquiry ID",
      "Created At",
      "Customer Name",
      "Phone",
      "Email",
      "Enquiry Type",
      "Product Name",
      "Customization Details",
      "Preferred Date",
      "Message",
      "Status",
      "Source Page",
      "UTM Source",
      "UTM Medium",
      "UTM Campaign",
    ];

    const rows = filtered.map((e) => {
      let customDetails = "";
      if (e.customization_data) {
        try {
          const d = e.customization_data as Record<string, unknown>;
          customDetails = Object.entries(d)
            .map(([k, v]) => `${k}: ${v}`)
            .join("; ");
        } catch {}
      }

      return [
        sanitizeCsvCell(e.id),
        sanitizeCsvCell(e.created_at),
        sanitizeCsvCell(e.customer_name || ""),
        sanitizeCsvCell(e.phone || ""),
        sanitizeCsvCell(e.email || ""),
        sanitizeCsvCell(e.enquiry_type),
        sanitizeCsvCell(e.product_name || ""),
        sanitizeCsvCell(customDetails),
        sanitizeCsvCell(e.preferred_date || ""),
        sanitizeCsvCell(e.message || ""),
        sanitizeCsvCell(e.status),
        sanitizeCsvCell(e.source_page || "website"),
        sanitizeCsvCell(e.utm_source || ""),
        sanitizeCsvCell(e.utm_medium || ""),
        sanitizeCsvCell(e.utm_campaign || ""),
      ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\r\n");
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `happiee_cakez_enquiries_${dateStr}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("[CSV Export API] Error:", err);
    return NextResponse.json(
      { error: "Failed to export CSV" },
      { status: 500 }
    );
  }
}
