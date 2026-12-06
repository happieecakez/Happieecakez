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

function makePngBytes() {
  // Minimal valid PNG signature (89 50 4E 47 0D 0A 1A 0A) + 16 bytes
  return new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52]);
}

describe("Phase D1B-11 — Media, Enquiry & Diagnostic Hardening", () => {
  it("POST /api/admin/media succeeds with Storage, returns 503 without Base64 fallback in prod, and rejects invalid/oversized files", async () => {
    const createdMedia = [];
    let storageShouldFail = false;

    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async isAdminAuthenticated() {
          return true;
        },
      },
      "@/lib/data/mediaStore": {
        async getAdminMedia() {
          return [];
        },
        async createAdminMedia(item) {
          createdMedia.push(item);
          return { id: "med_1", ...item };
        },
      },
      "@/lib/security/auditLog": {
        async recordAuditLog() {},
      },
      "@/lib/supabase/server": {
        getSupabaseServerClient() {
          return {
            storage: {
              from() {
                return {
                  async upload() {
                    if (storageShouldFail) {
                      return { error: { message: "Bucket unavailable (internal)" } };
                    }
                    return { error: null };
                  },
                  getPublicUrl(p) {
                    return { data: { publicUrl: `https://example.supabase.co/storage/v1/object/public/happiee-media/${p}` } };
                  },
                };
              },
            },
          };
        },
      },
    });

    const { POST } = loadModule("@/app/api/admin/media/route");

    const makeUploadReq = (bytes, name, type) => {
      const fd = new FormData();
      fd.append("file", new File([bytes], name, { type }));
      fd.append("category", "products");
      return new Request("http://localhost:3000/api/admin/media", { method: "POST", body: fd });
    };

    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      // 1. Successful storage upload
      storageShouldFail = false;
      const okRes = await POST(makeUploadReq(makePngBytes(), "cake.png", "image/png"));
      assert.equal(okRes.status, 201);
      const okJson = await okRes.json();
      assert.equal(okJson.success, true);
      assert.match(createdMedia[0].publicUrl, /^https:\/\/example\.supabase\.co/);

      // 2. Production storage failure -> 503, NO Base64 persisted
      storageShouldFail = true;
      const failRes = await POST(makeUploadReq(makePngBytes(), "cake.png", "image/png"));
      assert.equal(failRes.status, 503);
      const failJson = await failRes.json();
      assert.equal(failJson.success, false);
      assert.ok(!JSON.stringify(failJson).includes("internal"));
      assert.equal(createdMedia.length, 1);

      // 3. Invalid MIME (SVG) rejected with 400
      const svgRes = await POST(
        makeUploadReq(new TextEncoder().encode("<svg></svg>"), "bad.svg", "image/svg+xml")
      );
      assert.equal(svgRes.status, 400);

      // 4. Oversized (> 5 MB) rejected with 400
      const bigBytes = new Uint8Array(5 * 1024 * 1024 + 10);
      bigBytes.set(makePngBytes(), 0);
      const bigRes = await POST(makeUploadReq(bigBytes, "huge.png", "image/png"));
      assert.equal(bigRes.status, 400);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it("POST /api/enquiries returns concise 400 errors and transparent 503 (never 200) on DB persistence failure", async () => {
    let shouldFailDb = false;

    const { loadModule } = createModuleSandbox({
      "@/lib/data/adminStore": {
        async recordPublicEnquiry(record) {
          if (shouldFailDb) {
            throw new Error("Failed to persist enquiry: raw postgres detail");
          }
          return record;
        },
      },
    });

    const { POST } = loadModule("@/app/api/enquiries/route");

    const makeReq = (body, ip = "203.0.113.50") =>
      new Request("http://localhost:3000/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify(body),
      });

    // 1. Valid enquiry
    const okRes = await POST(makeReq({ customer_name: "Priya", phone: "9876543210" }));
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.success, true);
    assert.equal(okJson.saved, true);

    // 2. Invalid enquiry -> concise 400 without Zod format tree
    const badRes = await POST(makeReq({ customer_name: "A", email: "bad" }, "203.0.113.51"));
    assert.equal(badRes.status, 400);
    const badJson = await badRes.json();
    assert.equal(badJson.success, false);
    assert.equal(typeof badJson.error, "string");
    assert.equal(badJson.errors, undefined);

    // 3. DB failure -> 503, saved=false, whatsappFallback=true, no internal error leaked
    shouldFailDb = true;
    const dbFailRes = await POST(makeReq({ customer_name: "Priya", phone: "9876543210" }, "203.0.113.52"));
    assert.equal(dbFailRes.status, 503);
    const dbFailJson = await dbFailRes.json();
    assert.equal(dbFailJson.success, false);
    assert.equal(dbFailJson.saved, false);
    assert.equal(dbFailJson.whatsappFallback, true);
    assert.ok(!dbFailJson.error.includes("raw postgres detail"));
  });

  it("submitEnquiryLead handles 503 safely without blocking WhatsApp fallback", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({ success: false, saved: false, whatsappFallback: true }),
        { status: 503, headers: { "content-type": "application/json" } }
      );
    try {
      const { loadModule } = createModuleSandbox();
      const { submitEnquiryLead } = loadModule("@/lib/whatsapp/service");
      const res = await submitEnquiryLead({ customer_name: "Priya", enquiry_type: "general" });
      assert.deepEqual(res, { success: false });
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("diagnose-supabase.mjs does not print secret key prefixes or suffixes", () => {
    const src = fs.readFileSync(path.join(ROOT, "scripts/diagnose-supabase.mjs"), "utf8");
    assert.doesNotMatch(src, /clean(?:Anon|Service)\.(?:substring|slice)\(/);
    assert.match(src, /ANON\/PUBLISHABLE KEY: \$\{cleanAnon \? 'Present' : '\(MISSING\)'\}/);
    assert.match(src, /SERVICE_ROLE KEY: \$\{cleanService \? 'Present' : '\(MISSING\)'\}/);
  });
});
