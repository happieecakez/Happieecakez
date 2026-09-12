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
    const body = await req.json();
    const { action, type, id, data, active, updates } = body;

    // 1. Action-based mutations
    if (action === "toggle_topping") {
      const updated = await updateCustomizationTopping(id, { active: Boolean(active) });
      return NextResponse.json({ success: true, item: updated });
    }

    if (action === "update_topping") {
      const updated = await updateCustomizationTopping(id, updates || {});
      return NextResponse.json({ success: true, item: updated });
    }

    if (action === "create_topping") {
      const created = await createCustomizationTopping(data || {});
      return NextResponse.json({ success: true, item: created });
    }

    if (action === "toggle_flavour") {
      const updated = await updateCustomizationFlavour(id, { active: Boolean(active) });
      return NextResponse.json({ success: true, item: updated });
    }

    if (action === "update_flavour") {
      const updated = await updateCustomizationFlavour(id, updates || {});
      return NextResponse.json({ success: true, item: updated });
    }

    if (action === "create_flavour") {
      const created = await createCustomizationFlavour(data || {});
      return NextResponse.json({ success: true, item: created });
    }

    if (action === "toggle_style") {
      const updated = await updateCustomizationStyle(id, { active: Boolean(active) });
      return NextResponse.json({ success: true, item: updated });
    }

    // 2. Type-based mutations (REST style)
    if (type === "flavour") {
      const created = await createCustomizationFlavour(data);
      return NextResponse.json({ success: true, item: created });
    }

    if (type === "topping") {
      const created = await createCustomizationTopping(data);
      return NextResponse.json({ success: true, item: created });
    }

    return NextResponse.json({ error: "Invalid type or action specified" }, { status: 400 });
  } catch (err) {
    console.error("[Admin Customization POST]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to process request" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { type, id, updates } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    }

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
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to update item" }, { status: 500 });
  }
}
