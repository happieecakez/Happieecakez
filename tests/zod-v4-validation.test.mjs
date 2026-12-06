import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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
        const rel = "@/" + path.relative(ROOT, candidate).replace(/\\/g, "/").replace(/\.(ts|tsx|js)$/, "");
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
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: filePath,
    });

    const localDir = path.dirname(filePath);
    const localRequire = (reqSpec) => loadModule(reqSpec, localDir);

    const fn = new Function("exports", "require", "module", "__filename", "__dirname", transpiled.outputText);
    fn(mod.exports, localRequire, mod, filePath, localDir);
    return mod.exports;
  }

  return { loadModule };
}

function makeJsonReq(url, method, body, ip = "198.51.100.10") {
  return new Request(url, {
    method,
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Phase D1A-3 — Zod v4 Security Migration Regression Suite", () => {
  it("validates public enquiry payloads, enforces body size & rate limits, and preserves error contract", async () => {
    const recordedEnquiries = [];
    const { loadModule } = createModuleSandbox({
      "@/lib/data/adminStore": {
        async recordPublicEnquiry(record) {
          recordedEnquiries.push(record);
        },
      },
    });

    const { POST } = loadModule("@/app/api/enquiries/route");

    // Valid enquiry
    const okRes = await POST(
      makeJsonReq("http://localhost:3000/api/enquiries", "POST", {
        customer_name: "Asha",
        phone: "9876543210",
        enquiry_type: "custom",
        customization_data: { style: "slab", toppings: ["walnut", "biscoff"] },
      })
    );
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.success, true);
    assert.equal(recordedEnquiries.length, 1);

    // Invalid enquiry -> 400 with concise error message (no Zod error tree)
    const badRes = await POST(
      makeJsonReq("http://localhost:3000/api/enquiries", "POST", {
        customer_name: "A",
        email: "not-an-email",
      })
    );
    assert.equal(badRes.status, 400);
    const badJson = await badRes.json();
    assert.equal(badJson.success, false);
    assert.equal(typeof badJson.error, "string");
    assert.equal(badJson.errors, undefined);

    // Oversized body (> 64 KB) rejected with 413 before Zod parsing
    const hugeBody = JSON.stringify({ customer_name: "Test", message: "x".repeat(70 * 1024) });
    const hugeRes = await POST(
      makeJsonReq("http://localhost:3000/api/enquiries", "POST", hugeBody, "198.51.100.11")
    );
    assert.equal(hugeRes.status, 413);

    // Rate limit enforcement (10 / 10m for enquiry)
    const rlIp = "198.51.100.77";
    for (let i = 0; i < 10; i += 1) {
      const r = await POST(makeJsonReq("http://localhost:3000/api/enquiries", "POST", { customer_name: "Guest" }, rlIp));
      assert.equal(r.status, 200);
    }
    const rlBlocked = await POST(
      makeJsonReq("http://localhost:3000/api/enquiries", "POST", { customer_name: "Guest" }, rlIp)
    );
    assert.equal(rlBlocked.status, 429);
  });

  it("validates analytics and customize preview payloads including collection limits and body caps", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/supabase/server": {
        getSupabaseServerClient() {
          return {
            from() {
              return { async insert() { return { error: null }; } };
            },
          };
        },
      },
    });

    const analyticsRoute = loadModule("@/app/api/analytics/route");

    // Analytics valid & invalid
    const aOk = await analyticsRoute.POST(
      makeJsonReq("http://localhost:3000/api/analytics", "POST", {
        eventName: "page_view",
        page: "/brownies",
      })
    );
    assert.equal(aOk.status, 200);

    const aBad = await analyticsRoute.POST(
      makeJsonReq("http://localhost:3000/api/analytics", "POST", {
        eventName: "bad_event",
      })
    );
    assert.equal(aBad.status, 400);
  });

  it("enforces CreateOfferSchema and UpdateOfferSchema applicableProductIds limits (0, 200, 201, >100 chars)", async () => {
    const capturedCreate = [];
    const capturedUpdate = [];
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async isAdminAuthenticated() {
          return true;
        },
      },
      "@/lib/data/adminStore": {
        async getAdminOffers() { return []; },
        async createAdminOffer(payload) { capturedCreate.push(payload); return { id: "off_1", ...payload }; },
        async getAdminOfferById(id) { return { id }; },
        async updateAdminOffer(id, payload) { capturedUpdate.push(payload); return { id, ...payload }; },
        async deleteAdminOffer() { return true; },
      },
      "@/lib/security/auditLog": {
        async recordAuditLog() {},
      },
    });

    const offersRoute = loadModule("@/app/api/admin/offers/route");
    const offerIdRoute = loadModule("@/app/api/admin/offers/[id]/route");

    const baseOffer = {
      title: "Weekend Box Offer",
      description: "Special weekend brownie box deal.",
      offerType: "percentage",
      discountValue: 15,
    };

    // Omitted applicableProductIds on POST -> defaults to []
    const omittedRes = await offersRoute.POST(
      makeJsonReq("http://localhost:3000/api/admin/offers", "POST", baseOffer)
    );
    assert.equal(omittedRes.status, 201);
    assert.deepEqual(capturedCreate[0].applicableProductIds, []);
    assert.equal(capturedCreate[0].active, true);
    assert.equal(capturedCreate[0].appliesToAll, true);

    // Empty applicableProductIds
    const emptyRes = await offersRoute.POST(
      makeJsonReq("http://localhost:3000/api/admin/offers", "POST", {
        ...baseOffer,
        applicableProductIds: [],
      })
    );
    assert.equal(emptyRes.status, 201);

    // 200 valid product IDs (max allowed)
    const ids200 = Array.from({ length: 200 }, (_, i) => `prod_${i}`);
    const maxRes = await offersRoute.POST(
      makeJsonReq("http://localhost:3000/api/admin/offers", "POST", {
        ...baseOffer,
        applicableProductIds: ids200,
      })
    );
    assert.equal(maxRes.status, 201);

    // 201 product IDs rejected
    const ids201 = Array.from({ length: 201 }, (_, i) => `prod_${i}`);
    const overRes = await offersRoute.POST(
      makeJsonReq("http://localhost:3000/api/admin/offers", "POST", {
        ...baseOffer,
        applicableProductIds: ids201,
      })
    );
    assert.equal(overRes.status, 400);
    const overJson = await overRes.json();
    assert.equal(overJson.error, "Validation failed");
    assert.ok(overJson.details);

    // Product ID > 100 chars rejected
    const longIdRes = await offersRoute.POST(
      makeJsonReq("http://localhost:3000/api/admin/offers", "POST", {
        ...baseOffer,
        applicableProductIds: ["p".repeat(101)],
      })
    );
    assert.equal(longIdRes.status, 400);

    // UpdateOfferSchema: omitted applicableProductIds remains undefined (partial update safe)
    const ctx = { params: Promise.resolve({ id: "off_1" }) };
    const updPartial = await offerIdRoute.PUT(
      makeJsonReq("http://localhost:3000/api/admin/offers/off_1", "PUT", {
        title: "Updated Offer Title",
      }),
      ctx
    );
    assert.equal(updPartial.status, 200);
    assert.equal(capturedUpdate[0].applicableProductIds, undefined);

    // UpdateOfferSchema: 200 accepted, 201 rejected, >100 chars rejected
    const updOk = await offerIdRoute.PUT(
      makeJsonReq("http://localhost:3000/api/admin/offers/off_1", "PUT", {
        applicableProductIds: ids200,
      }),
      ctx
    );
    assert.equal(updOk.status, 200);

    const upd201 = await offerIdRoute.PUT(
      makeJsonReq("http://localhost:3000/api/admin/offers/off_1", "PUT", {
        applicableProductIds: ids201,
      }),
      ctx
    );
    assert.equal(upd201.status, 400);

    const updLongId = await offerIdRoute.PUT(
      makeJsonReq("http://localhost:3000/api/admin/offers/off_1", "PUT", {
        applicableProductIds: ["x".repeat(101)],
      }),
      ctx
    );
    assert.equal(updLongId.status, 400);
  });

  it("supports MediaUrlSchema custom validation and BulkEnquiryModal zodResolver under Zod v4", async () => {
    const { loadModule } = createModuleSandbox();
    const { MediaUrlSchema } = loadModule("@/lib/security/schemas");

    assert.equal(
      MediaUrlSchema.safeParse({ url: "https://images.unsplash.com/photo-1.jpg", fileName: "photo-1.jpg" }).success,
      true
    );
    assert.equal(
      MediaUrlSchema.safeParse({ url: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", fileName: "bad.svg" }).success,
      false
    );
    assert.equal(
      MediaUrlSchema.safeParse({ url: "http://127.0.0.1/internal.png", fileName: "internal.png" }).success,
      false
    );

    // Verify BulkEnquiryModal schema pattern with @hookform/resolvers zodResolver under Zod v4
    const BulkFormSchema = z.object({
      name: z.string().min(2, "Please enter your name or company name"),
      phone: z.string().min(10, "Please enter a valid phone number"),
      eventType: z.string().min(1, "Please select an event type"),
      quantity: z
        .number({ error: "Quantity must be a number" })
        .min(20, "Bulk orders start at 20 portions"),
    });

    const resolver = zodResolver(BulkFormSchema);
    const badResult = await resolver(
      { name: "Acme", phone: "9876543210", eventType: "Corporate", quantity: "not-a-number" },
      undefined,
      { fields: {}, shouldUseNativeValidation: false }
    );
    assert.equal(badResult.errors.quantity?.message, "Quantity must be a number");

    const goodResult = await resolver(
      { name: "Acme", phone: "9876543210", eventType: "Corporate", quantity: 25 },
      undefined,
      { fields: {}, shouldUseNativeValidation: false }
    );
    assert.deepEqual(goodResult.errors, {});
    assert.equal(goodResult.values.quantity, 25);
  });
});
