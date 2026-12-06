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

function assertAdminNoStoreHeaders(res) {
  const cc = res.headers.get("cache-control") || "";
  assert.match(cc, /\bno-store\b/i);
  assert.match(cc, /\bprivate\b/i);
  assert.equal(res.headers.get("pragma"), "no-cache");
}

describe("Phase D1B-2 — Admin Cache-Control Security", () => {
  it("withAdminNoStore preserves status, headers, cookies, and streamed body (including immutable headers)", async () => {
    const { loadModule } = createModuleSandbox();
    const { withAdminNoStore } = loadModule("@/lib/admin/headers");

    // Standard mutable Response
    const res = new Response("csv,data\n1,2", {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="test.csv"',
        "Set-Cookie": "happiee_admin_session=abc; HttpOnly; Path=/",
      },
    });
    const wrapped = withAdminNoStore(res);
    assert.equal(wrapped.status, 200);
    assert.equal(wrapped.headers.get("content-type"), "text/csv; charset=utf-8");
    assert.equal(wrapped.headers.get("content-disposition"), 'attachment; filename="test.csv"');
    assert.ok(wrapped.headers.get("set-cookie")?.includes("happiee_admin_session=abc"));
    assertAdminNoStoreHeaders(wrapped);
    assert.equal(await wrapped.text(), "csv,data\n1,2");

    // Immutable-header Response fallback (must not buffer/consume stream)
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("streamed-ok"));
        controller.close();
      },
    });
    const immutableRes = new Response(stream, {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
    Object.defineProperty(immutableRes, "headers", {
      value: new Proxy(immutableRes.headers, {
        get(target, prop) {
          if (prop === "set") {
            return () => {
              throw new TypeError("Headers are immutable");
            };
          }
          const val = Reflect.get(target, prop);
          return typeof val === "function" ? val.bind(target) : val;
        },
      }),
    });

    const wrappedImmutable = withAdminNoStore(immutableRes);
    assert.equal(wrappedImmutable.status, 201);
    assert.equal(wrappedImmutable.headers.get("content-type"), "application/json");
    assertAdminNoStoreHeaders(wrappedImmutable);
    assert.equal(await wrappedImmutable.text(), "streamed-ok");
  });

  it("middleware applies no-store + private + Pragma: no-cache to redirects, 401s, and authenticated next()", async () => {
    let authed = false;
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async verifyAdminSessionEdge() {
          return authed;
        },
      },
    });
    const { NextRequest } = require("next/server");
    const { middleware } = loadModule("@/middleware");

    // Unauthenticated /admin -> 307 redirect with no-store
    const adminUnauth = await middleware(new NextRequest("http://localhost:3000/admin"));
    assert.equal(adminUnauth.status, 307);
    assertAdminNoStoreHeaders(adminUnauth);

    // Unauthenticated /api/admin/enquiries -> 401 with no-store
    const apiUnauth = await middleware(new NextRequest("http://localhost:3000/api/admin/enquiries"));
    assert.equal(apiUnauth.status, 401);
    assertAdminNoStoreHeaders(apiUnauth);

    // Authenticated /api/admin/products -> NextResponse.next() with no-store + baseline headers
    authed = true;
    const apiAuth = await middleware(new NextRequest("http://localhost:3000/api/admin/products"));
    assert.equal(apiAuth.status, 200);
    assertAdminNoStoreHeaders(apiAuth);
    assert.equal(apiAuth.headers.get("x-frame-options"), "DENY");
  });

  it("enquiries export route applies no-store policy to 401, 200 CSV, and 500 error responses", async () => {
    let authed = false;
    let shouldThrow = false;
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async isAdminAuthenticated() {
          return authed;
        },
      },
      "@/lib/data/adminStore": {
        async getAdminEnquiries() {
          if (shouldThrow) throw new Error("DB error");
          return [
            {
              id: "enq_1",
              created_at: "2026-12-05T00:00:00Z",
              customer_name: "Test Customer",
              phone: "9876543210",
              email: "test@example.com",
              enquiry_type: "general",
              status: "new",
              message: "Hello",
            },
          ];
        },
      },
      "@/lib/security/auditLog": {
        async recordAuditLog() {},
      },
    });

    const { GET } = loadModule("@/app/api/admin/enquiries/export/route");

    // 401
    const r401 = await GET(new Request("http://localhost:3000/api/admin/enquiries/export"));
    assert.equal(r401.status, 401);
    assertAdminNoStoreHeaders(r401);

    // 200 CSV
    authed = true;
    const r200 = await GET(new Request("http://localhost:3000/api/admin/enquiries/export"));
    assert.equal(r200.status, 200);
    assertAdminNoStoreHeaders(r200);
    assert.equal(r200.headers.get("content-type"), "text/csv; charset=utf-8");
    assert.match(r200.headers.get("content-disposition") || "", /attachment; filename="happiee_cakez_enquiries_/);
    const csv = await r200.text();
    assert.match(csv, /"Test Customer"/);

    // 500
    shouldThrow = true;
    const r500 = await GET(new Request("http://localhost:3000/api/admin/enquiries/export"));
    assert.equal(r500.status, 500);
    assertAdminNoStoreHeaders(r500);
  });

  it("Vite apiRouter applies no-store to /api/admin/* without adding it to public /api/settings", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async verifyAdminSessionEdge() {
          return false;
        },
      },
      "@/lib/data/settingsStore": {
        async getSiteSettings() {
          return { brandName: "Happiee-Cakez" };
        },
      },
    });
    const { handleApiRequest } = loadModule("@/server/apiRouter");

    const adminRes = await handleApiRequest(new Request("http://localhost:3000/api/admin/products"));
    assert.equal(adminRes.status, 401);
    assertAdminNoStoreHeaders(adminRes);

    const publicRes = await handleApiRequest(new Request("http://localhost:3000/api/settings"));
    assert.equal(publicRes.status, 200);
    assert.equal(
      publicRes.headers.get("cache-control"),
      "public, s-maxage=30, stale-while-revalidate=300"
    );
  });
});
