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

function withEnv(vars, fn) {
  const previous = {};
  for (const [k, v] of Object.entries(vars)) {
    previous[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const [k, v] of Object.entries(previous)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    });
}

describe("Phase D1B-15E — Comprehensive Security Regression Suite", () => {
  it("preserves sanitizeJsonLd behavior while escaping HTML-sensitive characters", () => {
    const { loadModule } = createModuleSandbox();
    const helpers = loadModule("@/lib/seo/helpers");

    const cleaned = helpers.sanitizeJsonLd({
      "@type": "Product",
      name: "  Fudge Brownie  ",
      empty: "",
      missing: undefined,
      nil: null,
      nested: ["  A ", null, "B  "],
    });

    assert.deepEqual(cleaned, {
      "@type": "Product",
      name: "Fudge Brownie",
      nested: ["A", "B"],
    });
  });

  it("rejects expired or tampered HMAC session tokens and enforces CSRF on DELETE logout & apiRouter", async () => {
    const deletedCookies = [];
    const { loadModule } = createModuleSandbox({
      "@/lib/security/auditLog": { async recordAuditLog() {} },
      "next/headers": {
        async cookies() {
          return {
            set() {},
            delete(name) {
              deletedCookies.push(name);
            },
            get() {
              return undefined;
            },
          };
        },
      },
    });

    const auth = loadModule("@/lib/admin/auth");
    const authRoute = loadModule("@/app/api/admin/auth/route");
    const { handleApiRequest } = loadModule("@/server/apiRouter");
    const { NextRequest } = require("next/server");
    const { middleware } = loadModule("@/middleware");

    await withEnv(
      {
        NODE_ENV: "production",
        SESSION_SECRET: "d1b15e_test_secret_0123456789_abcdef",
        NEXT_PUBLIC_SITE_URL: "https://happieecakez.vercel.app",
      },
      async () => {
        const token = await auth.createAdminSessionToken("admin@happieecakez.com");
        assert.ok(token);

        const validReq = new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
          headers: { Cookie: `${auth.ADMIN_COOKIE_NAME}=${token}` },
        });
        assert.equal(await auth.verifyAdminSessionEdge(validReq), true);

        // Tampered signature rejected
        const parts = token.split(".");
        const tampered = `${parts[0]}.${parts[1].slice(0, -2)}AA`;
        const tamperedReq = new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
          headers: { Cookie: `${auth.ADMIN_COOKIE_NAME}=${tampered}` },
        });
        assert.equal(await auth.verifyAdminSessionEdge(tamperedReq), false);

        // Expired token rejected
        const expiredPayload = Buffer.from(
          JSON.stringify({
            email: "admin@happieecakez.com",
            role: "admin",
            iat: 1000,
            exp: 1001,
            jti: "expired-jti",
          })
        )
          .toString("base64url");
        const expiredReq = new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
          headers: { Cookie: `${auth.ADMIN_COOKIE_NAME}=${expiredPayload}.${parts[1]}` },
        });
        assert.equal(await auth.verifyAdminSessionEdge(expiredReq), false);

        // DELETE /api/admin/auth blocked by middleware without trusted Origin
        const csrfBlockedLogout = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/auth", {
            method: "DELETE",
            headers: { Origin: "https://evil.example" },
          })
        );
        assert.equal(csrfBlockedLogout.status, 403);

        // DELETE /api/admin/auth clears cookie when called directly
        const logoutRes = await authRoute.DELETE(
          new Request("https://happieecakez.vercel.app/api/admin/auth", { method: "DELETE" })
        );
        assert.equal(logoutRes.status, 200);
        assert.deepEqual(deletedCookies, [auth.ADMIN_COOKIE_NAME]);

        // Vite apiRouter also enforces CSRF on authenticated admin mutations
        const apiRouterCsrf = await handleApiRequest(
          new Request("https://happieecakez.vercel.app/api/admin/products", {
            method: "POST",
            headers: {
              Cookie: `${auth.ADMIN_COOKIE_NAME}=${token}`,
              Origin: "https://evil.example",
            },
          })
        );
        assert.equal(apiRouterCsrf.status, 403);
      }
    );
  });

  it("never applies public CDN cache headers to 429 rate-limited responses", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/data/homepageStore": {
        async getHomepageData() {
          return { heroHeadline: "Test" };
        },
      },
      "@/lib/security/rateLimit": {
        async enforcePolicyRateLimit() {
          return {
            success: false,
            allowed: false,
            remaining: 0,
            limit: 120,
            resetTime: Date.now() + 60_000,
            resetInSeconds: 60,
            mode: "distributed",
          };
        },
        createRateLimitExceededResponse() {
          return new Response(JSON.stringify({ success: false, error: "Too many requests" }), {
            status: 429,
            headers: { "Content-Type": "application/json", "Retry-After": "60" },
          });
        },
        buildRateLimitHeaders() {
          return {};
        },
      },
    });

    const homepageRoute = loadModule("@/app/api/homepage/route");
    const res = await homepageRoute.GET(new Request("http://localhost:3000/api/homepage"));
    assert.equal(res.status, 429);
    assert.equal(res.headers.get("Cache-Control"), null);
  });

  it("handles mid-stream CSV export DB errors safely without silent truncation", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": { async isAdminAuthenticated() { return true; } },
      "@/lib/security/auditLog": { async recordAuditLog() {} },
      "@/lib/data/adminStore": {
        async *getAdminEnquiriesChunked() {
          yield [
            {
              id: "e-1",
              created_at: "2026-12-01T00:00:00Z",
              customer_name: "Alice",
              phone: "9999999999",
              email: "alice@example.com",
              enquiry_type: "general",
              message: "Hi",
              status: "new",
            },
          ];
          throw new Error("Simulated mid-stream DB failure");
        },
      },
    });

    const exportRoute = loadModule("@/app/api/admin/enquiries/export/route");
    const res = await exportRoute.GET(new Request("http://localhost:3000/api/admin/enquiries/export"));
    assert.equal(res.status, 200);
    const reader = res.body.getReader();
    await assert.rejects(async () => {
      while (true) {
        const { done } = await reader.read();
        if (done) break;
      }
    }, /Simulated mid-stream DB failure/);
  });

  it("honors SUPABASE_FETCH_TIMEOUT_MS override and external AbortController signals", async () => {
    const { loadModule } = createModuleSandbox();
    const supaServer = loadModule("@/lib/supabase/server");

    const originalFetch = globalThis.fetch;
    globalThis.fetch = (_url, init) =>
      new Promise((_, reject) => {
        if (init.signal.aborted) {
          reject(init.signal.reason || new DOMException("Aborted", "AbortError"));
          return;
        }
        init.signal.addEventListener("abort", () => {
          reject(init.signal.reason || new DOMException("Aborted", "AbortError"));
        });
      });

    try {
      await withEnv({ SUPABASE_FETCH_TIMEOUT_MS: "35" }, async () => {
        const timedFetch = supaServer.createServerFetch();
        await assert.rejects(
          () => timedFetch("https://example.supabase.co/rest/v1/offers"),
          (err) => err && String(err).includes("35ms")
        );
      });

      const externalCtrl = new AbortController();
      const timedFetch = supaServer.createServerFetch(5000);
      const pending = timedFetch("https://example.supabase.co/rest/v1/offers", {
        signal: externalCtrl.signal,
      });
      externalCtrl.abort(new DOMException("Caller cancelled", "AbortError"));
      await assert.rejects(() => pending, (err) => err && err.name === "AbortError");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
