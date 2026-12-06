import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getAdminOfferById,
  updateAdminOffer,
  deleteAdminOffer,
} from "@/lib/data/adminStore";
import { recordAuditLog } from "@/lib/security/auditLog";
import { readBoundedJson } from "@/lib/security/schemas";

const UpdateOfferSchema = z
  .object({
    title: z.string().min(2).max(120).optional(),
    slug: z.string().max(120).optional(),
    shortDescription: z.string().max(250).optional().nullable(),
    description: z.string().min(5).max(2000).optional(),
    offerType: z.enum(["percentage", "fixed", "special_price", "combo", "enquiry_only"]).optional(),
    discountType: z.enum(["percentage", "fixed", "none"]).optional().nullable(),
    discountValue: z.number().nullable().optional(),
    bannerImage: z.string().url().optional().nullable().or(z.literal("")),
    startAt: z.string().datetime({ offset: true }).optional().nullable().or(z.string().optional().nullable()),
    endAt: z.string().datetime({ offset: true }).optional().nullable().or(z.string().optional().nullable()),
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    sortOrder: z.number().int().min(1).optional(),
    appliesToAll: z.boolean().optional(),
    applicableProductIds: z
      .array(z.string().max(100, "Product ID cannot exceed 100 characters"))
      .max(200, "Maximum 200 applicable product IDs allowed")
      .optional(),
    seoTitle: z.string().max(200).optional().nullable(),
    seoDescription: z.string().max(500).optional().nullable(),
    ogTitle: z.string().max(200).optional().nullable(),
    ogDescription: z.string().max(500).optional().nullable(),
    ogImage: z.string().optional().nullable(),
    canonicalUrl: z.string().optional().nullable(),
    noindex: z.boolean().optional(),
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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const offer = await getAdminOfferById(id);
  if (!offer) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  return NextResponse.json({ offer });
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
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = UpdateOfferSchema.safeParse(bodyResult.data);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const updated = await updateAdminOffer(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    await recordAuditLog({
      action: "offer_updated",
      resourceType: "offer",
      resourceId: id,
      details: { title: updated.title, active: updated.active },
    });

    return NextResponse.json({ success: true, offer: updated });
  } catch (err) {
    console.error("[API Admin Offer PUT]", err);
    return NextResponse.json({ error: "Failed to update offer" }, { status: 500 });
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
    const existing = await getAdminOfferById(id);
    await deleteAdminOffer(id);

    await recordAuditLog({
      action: "offer_deleted",
      resourceType: "offer",
      resourceId: id,
      details: { title: existing?.title || id },
    });

    return NextResponse.json({ success: true, message: "Offer deleted" });
  } catch (err) {
    console.error("[API Admin Offer DELETE]", err);
    return NextResponse.json({ error: "Failed to delete offer" }, { status: 500 });
  }
}
