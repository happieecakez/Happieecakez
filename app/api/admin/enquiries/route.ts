import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import * as adminStore from "@/lib/data/adminStore";
import { parsePaginationParams } from "@/lib/security/schemas";

export async function GET(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const parsedPage = parsePaginationParams(
    searchParams,
    adminStore.DEFAULT_ENQUIRIES_PAGE_SIZE ?? 50,
    adminStore.MAX_ENQUIRIES_PAGE_SIZE ?? 100
  );

  if (!parsedPage.ok) {
    return NextResponse.json({ error: parsedPage.error }, { status: 400 });
  }

  const status = searchParams.get("status") || undefined;
  const type = searchParams.get("type") || undefined;
  const search = searchParams.get("search") || searchParams.get("q") || undefined;

  if (typeof adminStore.getAdminEnquiriesPaginated === "function") {
    const result = await adminStore.getAdminEnquiriesPaginated({
      page: parsedPage.data.page,
      limit: parsedPage.data.limit,
      status,
      type,
      search,
    });
    return NextResponse.json(result);
  }

  const all = await adminStore.getAdminEnquiries();
  const paged = all.slice(parsedPage.data.offset, parsedPage.data.offset + parsedPage.data.limit);
  return NextResponse.json({
    enquiries: paged,
    pagination: {
      page: parsedPage.data.page,
      limit: parsedPage.data.limit,
      total: all.length,
      totalPages: Math.max(1, Math.ceil(all.length / parsedPage.data.limit)),
      hasMore: parsedPage.data.offset + paged.length < all.length,
    },
  });
}
