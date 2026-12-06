import { NextRequest, NextResponse } from "next/server";
import { normalizeIndianPhone } from "@/lib/whatsapp/service";
import { recordPublicEnquiry } from "@/lib/data/adminStore";
import { EnquiryInputSchema } from "@/lib/security/validation";
import { readBoundedJson } from "@/lib/security/schemas";
import {
  enforcePolicyRateLimit,
  createRateLimitExceededResponse,
  buildRateLimitHeaders,
} from "@/lib/security/rateLimit";
import { Enquiry, EnquiryType } from "@/types/enquiry";

export async function POST(req: NextRequest) {
  // 1. Enforce Distributed Rate Limiting: 10 submissions per 10 minutes per IP
  const rateCheck = await enforcePolicyRateLimit(req, "enquiry");
  if (!rateCheck.success) {
    return createRateLimitExceededResponse(
      rateCheck,
      "Too many enquiry submissions. Please wait a few moments before trying again."
    );
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    if (!bodyResult.data || typeof bodyResult.data !== "object" || Array.isArray(bodyResult.data)) {
      return NextResponse.json(
        { success: false, error: "Invalid enquiry submission data" },
        { status: 400 }
      );
    }

    const rawBody = bodyResult.data as Record<string, unknown>;

    // 2. Honeypot check: If the hidden bot field is filled, silently discard without error
    if (typeof rawBody.hp_field === "string" && rawBody.hp_field.trim() !== "") {
      return NextResponse.json({ success: true, id: "bot_ignored" });
    }

    // 3. Bot timing check: Reject automated sub-second submissions if timestamp provided
    if (rawBody._submit_time) {
      const timeElapsed = Date.now() - Number(rawBody._submit_time);
      if (timeElapsed < 500) {
        // Less than 500ms is inhumanly fast, discard silently
        return NextResponse.json({ success: true, id: "bot_ignored" });
      }
    }

    // 4. Validate payload with strict Zod schema & XSS sanitization
    const parsed = EnquiryInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid enquiry submission data";
      return NextResponse.json(
        {
          success: false,
          error: firstIssue,
        },
        {
          status: 400,
          headers: {
            "X-RateLimit-Remaining": rateCheck.remaining.toString(),
          },
        }
      );
    }

    const data = parsed.data;
    const phoneToNormalize = data.phone || data.customer_phone;
    const normalizedPhone = phoneToNormalize ? normalizeIndianPhone(phoneToNormalize) : null;
    const generatedId = crypto.randomUUID();

    const record: Partial<Enquiry> = {
      id: generatedId,
      customer_name: data.customer_name || null,
      phone: normalizedPhone,
      email: data.email || null,
      enquiry_type: (data.enquiry_type || "general") as EnquiryType,
      product_id: data.product_id || null,
      product_name: data.product_name || null,
      offer_id: data.offer_id || null,
      offer_name: data.offer_name || null,
      customization_data: (data.customization_data || data.customization_details || null) as Record<string, unknown> | null,
      message: data.message || "",
      preferred_date: data.preferred_date || null,
      source_page: data.source_page || "website",
      utm_source: data.utm_source || null,
      utm_medium: data.utm_medium || null,
      utm_campaign: data.utm_campaign || null,
      status: "new" as const,
    };

    // 5. Save to Central Store (Supabase + dev-only in-memory failsafe)
    await recordPublicEnquiry(record);

    return NextResponse.json(
      { success: true, saved: true, id: generatedId },
      {
        status: 200,
        headers: buildRateLimitHeaders(rateCheck),
      }
    );
  } catch (err) {
    console.error("[Enquiries API] Failed to persist enquiry:", err instanceof Error ? err.message : "UNKNOWN");
    return NextResponse.json(
      {
        success: false,
        saved: false,
        whatsappFallback: true,
        error: "We could not save your enquiry right now. Please continue on WhatsApp so our team receives your request.",
      },
      { status: 503 }
    );
  }
}
