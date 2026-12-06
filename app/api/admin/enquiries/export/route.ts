import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { withAdminNoStore } from "@/lib/admin/headers";
import * as adminStore from "@/lib/data/adminStore";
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
    return withAdminNoStore(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
  }

  const clientIp = getClientIp(req);
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get("status") || "all";
  const typeFilter = searchParams.get("type") || "all";
  const searchQuery = (searchParams.get("search") || "").toLowerCase().trim();

  try {
    const matchesFilters = (item: Enquiry): boolean => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesType = typeFilter === "all" || item.enquiry_type === typeFilter;
      const matchesSearch =
        searchQuery === "" ||
        (item.customer_name && item.customer_name.toLowerCase().includes(searchQuery)) ||
        (item.phone && item.phone.includes(searchQuery)) ||
        (item.email && item.email.toLowerCase().includes(searchQuery)) ||
        (item.message && item.message.toLowerCase().includes(searchQuery)) ||
        (item.product_name && item.product_name.toLowerCase().includes(searchQuery));

      return Boolean(matchesStatus && matchesType && matchesSearch);
    };

    const formatRow = (e: Enquiry): string => {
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
    };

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

    const encoder = new TextEncoder();
    const useChunkedGenerator = typeof adminStore.getAdminEnquiriesChunked === "function";
    const chunkIterator = useChunkedGenerator ? adminStore.getAdminEnquiriesChunked() : null;

    // Fetch first chunk (or fallback list) before opening the 200 stream so initial DB errors return 500
    const firstChunkStep = chunkIterator ? await chunkIterator.next() : null;
    const fallbackAll = chunkIterator ? null : await adminStore.getAdminEnquiries();

    let exportedCount = 0;
    const encodeMatchingChunk = (items: Enquiry[]): Uint8Array | null => {
      const lines: string[] = [];
      for (const item of items) {
        if (matchesFilters(item)) {
          lines.push(formatRow(item));
          exportedCount += 1;
        }
      }
      if (lines.length === 0) return null;
      return encoder.encode("\r\n" + lines.join("\r\n"));
    };

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          controller.enqueue(encoder.encode(headers.join(",")));

          if (fallbackAll) {
            const bytes = encodeMatchingChunk(fallbackAll);
            if (bytes) controller.enqueue(bytes);
            await recordAuditLog({
              action: "enquiries_csv_exported",
              resourceType: "enquiries",
              details: {
                exportedCount,
                statusFilter,
                typeFilter,
                searchQuery: searchQuery ? "[FILTERED]" : "none",
              },
              actor: "admin",
              ip: clientIp,
            });
            controller.close();
            return;
          }

          if (firstChunkStep && !firstChunkStep.done) {
            const bytes = encodeMatchingChunk(firstChunkStep.value);
            if (bytes) controller.enqueue(bytes);
          } else {
            await recordAuditLog({
              action: "enquiries_csv_exported",
              resourceType: "enquiries",
              details: {
                exportedCount,
                statusFilter,
                typeFilter,
                searchQuery: searchQuery ? "[FILTERED]" : "none",
              },
              actor: "admin",
              ip: clientIp,
            });
            controller.close();
          }
        } catch (err) {
          console.error("[CSV Export API] Stream start error:", err);
          controller.error(err);
        }
      },
      async pull(controller) {
        if (!chunkIterator) return;
        try {
          // Loop until a chunk produces output or the iterator finishes
          while (true) {
            const step = await chunkIterator.next();
            if (step.done) {
              await recordAuditLog({
                action: "enquiries_csv_exported",
                resourceType: "enquiries",
                details: {
                  exportedCount,
                  statusFilter,
                  typeFilter,
                  searchQuery: searchQuery ? "[FILTERED]" : "none",
                },
                actor: "admin",
                ip: clientIp,
              });
              controller.close();
              return;
            }
            const bytes = encodeMatchingChunk(step.value);
            if (bytes) {
              controller.enqueue(bytes);
              return;
            }
          }
        } catch (err) {
          console.error("[CSV Export API] Stream pull error:", err);
          controller.error(err);
        }
      },
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `happiee_cakez_enquiries_${dateStr}.csv`;

    return withAdminNoStore(
      new NextResponse(stream, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      })
    );
  } catch (err) {
    console.error("[CSV Export API] Error:", err);
    return withAdminNoStore(
      NextResponse.json(
        { error: "Failed to export CSV" },
        { status: 500 }
      )
    );
  }
}
