import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getAdminCustomizationStyles,
  getAdminCustomizationFlavours,
  getAdminCustomizationToppings,
  getOccasions,
  createCustomizationFlavour,
  updateCustomizationFlavour,
  createCustomizationTopping,
  updateCustomizationTopping,
  updateCustomizationStyle,
} from "@/lib/data/customizationStore";
import {
  CustomizationPostSchema,
  CustomizationPutSchema,
  readBoundedJson,
} from "@/lib/security/schemas";

export async function GET() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [styles, flavours, toppings, occasions] = await Promise.all([
    getAdminCustomizationStyles(),
    getAdminCustomizationFlavours(),
    getAdminCustomizationToppings(),
    getOccasions(),
  ]);

  return NextResponse.json({
    success: true,
    styles,
    flavours,
    toppings,
    occasions,
  });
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

    const parsed = CustomizationPostSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // 1. Action-based mutations
    if ("action" in payload) {
      if (payload.action === "toggle_topping") {
        const updated = await updateCustomizationTopping(payload.id, { active: payload.active });
        return NextResponse.json({ success: true, item: updated });
      }
      if (payload.action === "update_topping") {
        const updated = await updateCustomizationTopping(payload.id, payload.updates);
        return NextResponse.json({ success: true, item: updated });
      }
      if (payload.action === "create_topping") {
        const created = await createCustomizationTopping(payload.data);
        return NextResponse.json({ success: true, item: created });
      }
      if (payload.action === "toggle_flavour") {
        const updated = await updateCustomizationFlavour(payload.id, { active: payload.active });
        return NextResponse.json({ success: true, item: updated });
      }
      if (payload.action === "update_flavour") {
        const updated = await updateCustomizationFlavour(payload.id, payload.updates);
        return NextResponse.json({ success: true, item: updated });
      }
      if (payload.action === "create_flavour") {
        const created = await createCustomizationFlavour(payload.data);
        return NextResponse.json({ success: true, item: created });
      }
      if (payload.action === "toggle_style") {
        const updated = await updateCustomizationStyle(payload.id, { active: payload.active });
        return NextResponse.json({ success: true, item: updated });
      }
    }

    // 2. Type-based mutations (REST style)
    if ("type" in payload) {
      if (payload.type === "flavour") {
        const created = await createCustomizationFlavour(payload.data);
        return NextResponse.json({ success: true, item: created });
      }
      if (payload.type === "topping") {
        const created = await createCustomizationTopping(payload.data);
        return NextResponse.json({ success: true, item: created });
      }
    }

    return NextResponse.json({ error: "Invalid type or action specified" }, { status: 400 });
  } catch (err) {
    console.error("[Admin Customization POST]", err);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bodyResult = await readBoundedJson(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
    }

    const parsed = CustomizationPutSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", errors: parsed.error.format() },
        { status: 400 }
      );
    }

    const { type, id, updates } = parsed.data;

    if (type === "flavour") {
      const updated = await updateCustomizationFlavour(id, updates);
      return NextResponse.json({ success: true, item: updated });
    }

    if (type === "topping") {
      const updated = await updateCustomizationTopping(id, updates);
      return NextResponse.json({ success: true, item: updated });
    }

    if (type === "style") {
      const updated = await updateCustomizationStyle(id, updates);
      return NextResponse.json({ success: true, item: updated });
    }

    return NextResponse.json({ error: "Invalid type specified" }, { status: 400 });
  } catch (err) {
    console.error("[Admin Customization PUT]", err);
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}
