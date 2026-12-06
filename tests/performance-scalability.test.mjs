import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");

function createModuleSandbox(mocks = {}) {
  const cache = new Map();

  function resolveTarget(specifier, fromDir) {
    if (specifier === "server-only") return { mock: {}, id: "server-only" };
    if (mocks[specifier]) return { mock: mocks[specifier], id: specifier };

    let base;
    if (specifier.startsWith("@/")) {
      base = path.join(ROOT, specifier.slice(2));
    } else if (specifier.startsWith(".")) {
      base = path.resolve(fromDir, specifier);
    } else {
      return { external: specifier };
    }

    const candidates = [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      `${base}.js`,
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ];

    for (const candidate of candidates) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const rel =
          "@/" +
          path
            .relative(ROOT, candidate)
            .replace(/\\/g, "/")
            .replace(/\.(ts|tsx|js)$/, "");
        if (mocks[rel]) return { mock: mocks[rel], id: rel };
        return { filePath: candidate };
      }
    }

    throw new Error(`Cannot resolve '${specifier}' from '${fromDir}'`);
  }

  function loadModule(specifier, fromDir = ROOT) {
    const resolved = resolveTarget(specifier, fromDir);
    if (resolved.mock) return resolved.mock;
    if (resolved.external) return require(resolved.external);

    const { filePath } = resolved;
    if (cache.has(filePath)) return cache.get(filePath).exports;

    const mod = { exports: {} };
    cache.set(filePath, mod);

    const source = fs.readFileSync(filePath, "utf8");
    const transpiled = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
      },
      fileName: filePath,
    });

    const localRequire = (dep) => loadModule(dep, path.dirname(filePath));
    const fn = new Function(
      "exports",
      "require",
      "module",
      "__filename",
      "__dirname",
      transpiled.outputText
    );
    fn(mod.exports, localRequire, mod, filePath, path.dirname(filePath));
    return mod.exports;
  }

  return { loadModule };
}

describe("Phase D1B-15B — Public API CDN Caching & Sitemap ISR", () => {
  it("sets public s-maxage=30, stale-while-revalidate=300 on public 200 GETs and never on 404/429", async () => {
    const sampleOffer = {
      id: "off-1",
      slug: "weekend-box",
      title: "Weekend Box",
      active: true,
      offerType: "discount",
    };

    const { loadModule } = createModuleSandbox({
      "@/lib/data/homepageStore": {
        async getHomepageData() {
          return { heroHeadline: "Fresh Brownies" };
        },
      },
      "@/lib/data/adminStore": {
        async getActiveOffers() {
          return [sampleOffer];
        },
        async getOfferBySlug(slug) {
          return slug === "weekend-box" ? sampleOffer : null;
        },
        getOfferStatus() {
          return "active";
        },
      },
      "@/lib/data/settingsStore": {
        async getSiteSettings() {
          return { brandName: "Happiee-Cakez" };
        },
      },
    });

    const homepageRoute = loadModule("@/app/api/homepage/route");
    const offersRoute = loadModule("@/app/api/offers/route");
    const offerSlugRoute = loadModule("@/app/api/offers/[slug]/route");
    const settingsRoute = loadModule("@/app/api/settings/route");
    const sitemapMod = loadModule("@/app/sitemap");

    assert.equal(sitemapMod.revalidate, 300);

    const expectedCache = "public, s-maxage=30, stale-while-revalidate=300";

    const rHome = await homepageRoute.GET(new Request("http://localhost:3000/api/homepage", { headers: { "x-forwarded-for": "198.51.100.1" } }));
    assert.equal(rHome.status, 200);
    assert.equal(rHome.headers.get("Cache-Control"), expectedCache);

    const rOffers = await offersRoute.GET(new Request("http://localhost:3000/api/offers", { headers: { "x-forwarded-for": "198.51.100.2" } }));
    assert.equal(rOffers.status, 200);
    assert.equal(rOffers.headers.get("Cache-Control"), expectedCache);

    const rOfferOk = await offerSlugRoute.GET(
      new Request("http://localhost:3000/api/offers/weekend-box", { headers: { "x-forwarded-for": "198.51.100.3" } }),
      { params: Promise.resolve({ slug: "weekend-box" }) }
    );
    assert.equal(rOfferOk.status, 200);
    assert.equal(rOfferOk.headers.get("Cache-Control"), expectedCache);

    const rOffer404 = await offerSlugRoute.GET(
      new Request("http://localhost:3000/api/offers/missing", { headers: { "x-forwarded-for": "198.51.100.4" } }),
      { params: Promise.resolve({ slug: "missing" }) }
    );
    assert.equal(rOffer404.status, 404);
    assert.equal(rOffer404.headers.get("Cache-Control"), null);

    const rSettings = await settingsRoute.GET(new Request("http://localhost:3000/api/settings", { headers: { "x-forwarded-for": "198.51.100.5" } }));
    assert.equal(rSettings.status, 200);
    assert.equal(rSettings.headers.get("Cache-Control"), expectedCache);
  });
});

describe("Phase D1B-15B — Pagination, Chunked CSV Export & Analytics Bounds", () => {
  it("enforces pagination boundaries, invalid params (400), deterministic ordering, and auth", async () => {
    let authed = false;
    const sampleEnquiries = [
      { id: "e-1", created_at: "2026-12-01T10:00:00Z", customer_name: "A", enquiry_type: "general", message: "m1", status: "new" },
      { id: "e-2", created_at: "2026-12-02T10:00:00Z", customer_name: "B", enquiry_type: "general", message: "m2", status: "new" },
      { id: "e-3", created_at: "2026-12-03T10:00:00Z", customer_name: "C", enquiry_type: "general", message: "m3", status: "new" },
      { id: "e-4", created_at: "2026-12-03T10:00:00Z", customer_name: "D", enquiry_type: "general", message: "m4", status: "new" },
      { id: "e-5", created_at: "2026-12-04T10:00:00Z", customer_name: "E", enquiry_type: "general", message: "m5", status: "new" },
    ];

    globalThis.__happieeEnquiries = sampleEnquiries;
    globalThis.__happieeMedia = Array.from({ length: 4 }, (_, i) => ({
      id: `m-${i + 1}`,
      fileName: `img-${i + 1}.jpg`,
      title: `Image ${i + 1}`,
      altText: "Alt",
      url: `/images/${i + 1}.jpg`,
      category: "products",
      size: 1000,
      createdAt: `2026-12-0${i + 1}T00:00:00Z`,
    }));

    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async isAdminAuthenticated() {
          return authed;
        },
      },
      "@/lib/supabase/server": {
        getSupabaseServerClient() {
          return null;
        },
      },
    });

    const enquiriesRoute = loadModule("@/app/api/admin/enquiries/route");
    const mediaRoute = loadModule("@/app/api/admin/media/route");

    // Unauthenticated rejected with 401
    const unauth = await enquiriesRoute.GET(new Request("http://localhost:3000/api/admin/enquiries"));
    assert.equal(unauth.status, 401);

    authed = true;

    // Invalid pagination params -> 400
    for (const badUrl of [
      "http://localhost:3000/api/admin/enquiries?page=0",
      "http://localhost:3000/api/admin/enquiries?page=-2",
      "http://localhost:3000/api/admin/enquiries?page=abc",
      "http://localhost:3000/api/admin/enquiries?limit=0",
      "http://localhost:3000/api/admin/enquiries?limit=101",
      "http://localhost:3000/api/admin/media?limit=101",
    ]) {
      const target = badUrl.includes("/media") ? mediaRoute : enquiriesRoute;
      const rBad = await target.GET(new Request(badUrl));
      assert.equal(rBad.status, 400, `Expected 400 for ${badUrl}`);
    }

    // Page 1, limit 2 -> deterministic created_at DESC, id DESC (e-5, e-4)
    const p1 = await (await enquiriesRoute.GET(new Request("http://localhost:3000/api/admin/enquiries?page=1&limit=2"))).json();
    assert.deepEqual(p1.enquiries.map((e) => e.id), ["e-5", "e-4"]);
    assert.deepEqual(p1.pagination, { page: 1, limit: 2, total: 5, totalPages: 3, hasMore: true });

    // Page 3, limit 2 -> (e-1), hasMore: false
    const p3 = await (await enquiriesRoute.GET(new Request("http://localhost:3000/api/admin/enquiries?page=3&limit=2"))).json();
    assert.deepEqual(p3.enquiries.map((e) => e.id), ["e-1"]);
    assert.equal(p3.pagination.hasMore, false);

    // Empty page -> []
    const p4 = await (await enquiriesRoute.GET(new Request("http://localhost:3000/api/admin/enquiries?page=4&limit=2"))).json();
    assert.deepEqual(p4.enquiries, []);
    assert.equal(p4.pagination.hasMore, false);

    // Media pagination
    const mRes = await (await mediaRoute.GET(new Request("http://localhost:3000/api/admin/media?page=2&limit=2"))).json();
    assert.equal(mRes.items.length, 2);
    assert.deepEqual(mRes.pagination, { page: 2, limit: 2, total: 4, totalPages: 2, hasMore: false });
  });

  it("renders AdminEnquiriesPage with bounded getAdminEnquiriesPaginated instead of unbounded getAdminEnquiries", async () => {
    let paginatedCalledWith = null;
    let unboundedCalled = false;
    const { loadModule } = createModuleSandbox({
      "@/lib/data/adminStore": {
        async getAdminEnquiries() {
          unboundedCalled = true;
          return [];
        },
        async getAdminEnquiriesPaginated(opts) {
          paginatedCalledWith = opts;
          return {
            enquiries: [{ id: "e-1", status: "new", enquiry_type: "general", message: "Hi", created_at: "2026-12-01T00:00:00Z" }],
            pagination: { page: 1, limit: 15, total: 1, totalPages: 1, hasMore: false },
          };
        },
      },
      "@/components/admin/EnquiryListClient": {
        default: function MockEnquiryListClient(props) {
          return props;
        },
      },
    });

    const pageMod = loadModule("@/app/admin/(dashboard)/enquiries/page");
    const rendered = await pageMod.default();
    assert.equal(unboundedCalled, false);
    assert.deepEqual(paginatedCalledWith, { page: 1, limit: 15 });
    assert.ok(rendered && rendered.props && rendered.props.children);
    const clientEl = rendered.props.children;
    assert.equal(clientEl.props.initialEnquiries.length, 1);
    assert.deepEqual(clientEl.props.initialPagination, {
      page: 1,
      limit: 15,
      total: 1,
      totalPages: 1,
      hasMore: false,
    });
  });

  it("streams large CSV exports across multiple bounded chunks without truncation", async () => {
    const totalRows = 450;
    const rangeCalls = [];
    const mockDataset = Array.from({ length: totalRows }, (_, i) => ({
      id: `enq-${i + 1}`,
      created_at: "2026-12-01T10:00:00Z",
      customer_name: i === 0 ? "=SUM(1+1)" : `Customer ${i + 1}`,
      phone: "9876543210",
      email: `c${i + 1}@example.com`,
      enquiry_type: "general",
      product_name: "Classic Fudge",
      customization_data: null,
      preferred_date: null,
      message: "Hello",
      status: "new",
      source_page: "/brownies",
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
    }));

    const mockSupabase = {
      from() {
        return {
          select() { return this; },
          order() { return this; },
          async range(from, to) {
            rangeCalls.push([from, to]);
            return { data: mockDataset.slice(from, to + 1), error: null };
          },
        };
      },
    };

    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": { async isAdminAuthenticated() { return true; } },
      "@/lib/supabase/server": { getSupabaseServerClient() { return mockSupabase; } },
      "@/lib/security/auditLog": { async recordAuditLog() {} },
    });

    const exportRoute = loadModule("@/app/api/admin/enquiries/export/route");
    const res = await exportRoute.GET(new Request("http://localhost:3000/api/admin/enquiries/export"));
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("Cache-Control")?.includes("no-store"));
    assert.ok(res.body && typeof res.body.getReader === "function", "Expected ReadableStream response body");

    // Read stream chunk-by-chunk to verify true streaming across multiple chunks
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let streamedChunks = 0;
    let csv = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      streamedChunks += 1;
      csv += decoder.decode(value, { stream: true });
    }
    csv += decoder.decode();

    assert.ok(streamedChunks >= 3, `Expected >= 3 streamed chunks, got ${streamedChunks}`);
    const lines = csv.trim().split("\r\n");
    assert.equal(lines.length, totalRows + 1); // 1 header + 450 rows
    assert.ok(lines[1].includes("enq-1") && lines[1].includes("'=SUM(1+1)")); // ordering & formula sanitization
    assert.ok(lines[450].includes("enq-450"));
    assert.deepEqual(rangeCalls, [
      [0, 199],
      [200, 399],
      [400, 599],
    ]);
  });

  it("clamps oversized custom analytics date ranges and aborts slow Supabase fetches at timeout", async () => {
    const { loadModule } = createModuleSandbox();
    const analyticsStore = loadModule("@/lib/data/analyticsStore");
    const supaServer = loadModule("@/lib/supabase/server");

    const range = analyticsStore.resolveDateRange({
      preset: "custom",
      startDate: "2020-01-01",
      endDate: "2026-12-01",
    });
    const spanDays = (range.end.getTime() - range.start.getTime()) / (24 * 60 * 60 * 1000);
    assert.ok(spanDays <= analyticsStore.MAX_ANALYTICS_RANGE_DAYS + 0.01);

    // Test createServerFetch timeout abort safely
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (_url, init) =>
      new Promise((_, reject) => {
        init.signal.addEventListener("abort", () => {
          reject(init.signal.reason || new DOMException("Aborted", "AbortError"));
        });
      });

    try {
      const timedFetch = supaServer.createServerFetch(40);
      await assert.rejects(
        () => timedFetch("https://example.supabase.co/rest/v1/offers"),
        (err) => err && (err.name === "TimeoutError" || String(err).includes("timed out"))
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("validates supported presets and rejects invalid query parameters on /api/admin/analytics", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": { async isAdminAuthenticated() { return true; } },
      "@/lib/data/analyticsStore": {
        async getDashboardAnalytics(filter) {
          return {
            filter,
            pipeline: { totalEnquiries: 0, newCount: 0, contactedCount: 0, interestedCount: 0, confirmedCount: 0, completedCount: 0, cancelledCount: 0, conversionRate: 0, thisWeekCount: 0, thisMonthCount: 0 },
            trends: [],
            topProducts: [],
            customization: { totalCustomEnquiries: 0, egglessCount: 0, egglessPercentage: 0, topStyles: [], topFlavours: [], topToppings: [] },
            offers: [],
            urgentEnquiries: [],
            upcomingDates: [],
            recentActivity: [],
          };
        },
      },
    });

    const analyticsRoute = loadModule("@/app/api/admin/analytics/route");

    // All 7 canonical presets accepted
    for (const preset of ["today", "yesterday", "last_7_days", "last_30_days", "this_month", "all_time"]) {
      const res = await analyticsRoute.GET(new Request(`http://localhost:3000/api/admin/analytics?preset=${preset}`));
      assert.equal(res.status, 200, `Expected 200 for preset=${preset}`);
      const json = await res.json();
      assert.equal(json.filter.preset, preset);
    }

    // Custom preset with valid dates accepted
    const customOk = await analyticsRoute.GET(
      new Request("http://localhost:3000/api/admin/analytics?preset=custom&startDate=2026-11-01&endDate=2026-11-30")
    );
    assert.equal(customOk.status, 200);

    // Omitted preset defaults to last_30_days
    const defaultRes = await analyticsRoute.GET(new Request("http://localhost:3000/api/admin/analytics"));
    assert.equal(defaultRes.status, 200);
    assert.equal((await defaultRes.json()).filter.preset, "last_30_days");

    // Invalid preset, bad date format, and inverted date range rejected with 400
    for (const badUrl of [
      "http://localhost:3000/api/admin/analytics?preset=30d",
      "http://localhost:3000/api/admin/analytics?preset=custom&startDate=11-01-2026",
      "http://localhost:3000/api/admin/analytics?preset=custom&startDate=2026-12-10&endDate=2026-12-01",
    ]) {
      const rBad = await analyticsRoute.GET(new Request(badUrl));
      assert.equal(rBad.status, 400, `Expected 400 for ${badUrl}`);
    }

    // Confirm Vite AdminRoutes uses canonical ?preset=last_30_days and not ?range=
    const adminRoutesSrc = fs.readFileSync(path.join(ROOT, "src/views/admin/AdminRoutes.tsx"), "utf8");
    assert.ok(adminRoutesSrc.includes("/api/admin/analytics?preset=last_30_days"));
    assert.equal(adminRoutesSrc.includes("/api/admin/analytics?range="), false);
  });
});
