import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminOffers, createAdminOffer } from "@/lib/data/adminStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import { readBoundedJson } from "@/lib/security/schemas";

const CreateOfferSchema = z
  .object({
    title: z.string().min(2, "Offer title must be at least 2 characters").max(120),
    slug: z.string().max(120).optional(),
    shortDescription: z.string().max(250).optional().nullable(),
    description: z.string().min(5, "Description is required").max(2000),
    offerType: z.enum(["percentage", "fixed", "special_price", "combo", "enquiry_only"]),
    discountType: z.enum(["percentage", "fixed", "none"]).optional().nullable(),
    discountValue: z.number().nullable().optional(),
    bannerImage: z.string().url("Banner image must be a valid URL").optional().nullable().or(z.literal("")),
    startAt: z.string().datetime({ offset: true }).optional().nullable().or(z.string().optional().nullable()),
    endAt: z.string().datetime({ offset: true }).optional().nullable().or(z.string().optional().nullable()),
    active: z.boolean().default(true),
    featured: z.boolean().default(false),
    sortOrder: z.number().int().min(1).default(1),
    appliesToAll: z.boolean().default(true),
    applicableProductIds: z
      .array(z.string().max(100, "Product ID cannot exceed 100 characters"))
      .max(200, "Maximum 200 applicable product IDs allowed")
      .optional()
      .default([]),
    seoTitle: z.string().max(200).optional().nullable(),
    seoDescription: z.string().max(500).optional().nullable(),
    ogTitle: z.string().max(200).optional().nullable(),
    ogDescription: z.string().max(500).optional().nullable(),
    ogImage: z.string().optional().nullable(),
    canonicalUrl: z.string().optional().nullable(),
    noindex: z.boolean().optional().default(false),
  })
  .refine(
    (data) => {
      if (data.offerType === "percentage" && data.discountValue !== null && data.discountValue !== undefined) {
        return data.discountValue >= 1 && data.discountValue <= 100;
      }
      return true;
    },
    {
      message: "Percentage discount must be between 1% and 100%",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) => {
      if (data.offerType === "fixed" && data.discountValue !== null && data.discountValue !== undefined) {
        return data.discountValue > 0;
      }
      return true;
    },
    {
      message: "Fixed discount must be a positive number",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) => {
      if (data.startAt && data.endAt) {
        return new Date(data.endAt) >= new Date(data.startAt);
      }
      return true;
    },
    {
      message: "End date must not be before start date",
      path: ["endAt"],
    }
  );

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const offers = await getAdminOffers();
  return NextResponse.json({ offers });
}

export async function POST(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = CreateOfferSchema.safeParse(bodyResult.data);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const created = await createAdminOffer(parsed.data);

    await recordAuditLog({
      action: "offer_created",
      resourceType: "offer",
      resourceId: created.id,
      details: { title: created.title, offerType: created.offerType },
    });

    return NextResponse.json({ success: true, offer: created }, { status: 201 });
  } catch (err) {
    console.error("[API Admin Offers POST]", err);
    return NextResponse.json({ error: "Failed to create offer" }, { status: 500 });
  }
}
