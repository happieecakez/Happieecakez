import { NextRequest, NextResponse } from "next/server";
import { normalizeIndianPhone } from "@/lib/whatsapp/service";
import { recordPublicEnquiry } from "@/lib/data/adminStore";
import { EnquiryInputSchema } from "@/lib/security/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { Enquiry, EnquiryType } from "@/types/enquiry";

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateLimitKey = `enquiry:${clientIp}`;

  // 1. Enforce Rate Limiting: 10 submissions per 10 minutes per IP
  const rateCheck = checkRateLimit(rateLimitKey, 10, 10 * 60 * 1000);
  if (!rateCheck.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many enquiry submissions. Please wait a few moments before trying again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil((rateCheck.resetTime - Date.now()) / 1000).toString(),
          "X-RateLimit-Limit": rateCheck.limit.toString(),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const rawBody = await req.json();

    // 2. Honeypot check: If the hidden bot field is filled, silently discard without error
    if (rawBody.hp_field && rawBody.hp_field.trim() !== "") {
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
      return NextResponse.json(
        {
          success: false,
          error: "Invalid enquiry submission data",
          errors: parsed.error.format(),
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

    // 5. Save to Central Store (Supabase + In-memory failsafe)
    await recordPublicEnquiry(record);

    return NextResponse.json(
      { success: true, id: generatedId },
      {
        status: 200,
        headers: {
          "X-RateLimit-Remaining": rateCheck.remaining.toString(),
        },
      }
    );
  } catch (err) {
    console.error("[Enquiries API] Unexpected error:", err);
    // Non-blocking fallback so user can still proceed to WhatsApp
    return NextResponse.json(
      { success: true, fallback: true, id: crypto.randomUUID() },
      { status: 200 }
    );
  }
}
