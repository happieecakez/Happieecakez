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

describe("Phase D1B-15C — Trusted-Origin CSRF Validation", () => {
  it("validates Origin and Referer against canonical env origins and ignores spoofed Host", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/admin/auth": {
        async verifyAdminSessionEdge() {
          return true;
        },
      },
    });
    const { NextRequest } = require("next/server");
    const { middleware } = loadModule("@/middleware");
    const csrf = loadModule("@/lib/security/csrf");

    await withEnv(
      {
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://happieecakez.vercel.app",
        SITE_URL: undefined,
        APP_URL: undefined,
        VERCEL_URL: undefined,
        VERCEL_PROJECT_PRODUCTION_URL: undefined,
        ADMIN_ALLOWED_ORIGINS: undefined,
      },
      async () => {
        // 1. Trusted Origin accepted across POST, PUT, PATCH, DELETE
        for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
          const req = new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
            method,
            headers: { Origin: "https://happieecakez.vercel.app" },
          });
          const res = await middleware(req);
          assert.equal(res.status, 200, `Expected 200 for trusted ${method}`);
        }

        // 2. Wrong Origin -> 403 + no-store
        const wrongOrigin = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
            method: "POST",
            headers: { Origin: "https://evil.example.com" },
          })
        );
        assert.equal(wrongOrigin.status, 403);
        assert.ok(wrongOrigin.headers.get("cache-control")?.includes("no-store"));

        // 3. Wrong port -> 403
        const wrongPort = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
            method: "PUT",
            headers: { Origin: "https://happieecakez.vercel.app:8443" },
          })
        );
        assert.equal(wrongPort.status, 403);

        // 4. Wrong protocol -> 403
        const wrongProto = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/products", {
            method: "DELETE",
            headers: { Origin: "http://happieecakez.vercel.app" },
          })
        );
        assert.equal(wrongProto.status, 403);

        // 5. Malformed Origin -> 403
        for (const badOrigin of ["null", "not-a-url", "https://user:pass@happieecakez.vercel.app"]) {
          const rBad = await middleware(
            new NextRequest("https://happieecakez.vercel.app/api/admin/settings", {
              method: "PUT",
              headers: { Origin: badOrigin },
            })
          );
          assert.equal(rBad.status, 403, `Expected 403 for malformed origin '${badOrigin}'`);
        }

        // 6. Origin absent with valid Referer -> accepted; invalid Referer -> 403
        const validRef = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/offers", {
            method: "POST",
            headers: { Referer: "https://happieecakez.vercel.app/admin/offers" },
          })
        );
        assert.equal(validRef.status, 200);

        const badRef = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/offers", {
            method: "POST",
            headers: { Referer: "https://attacker.example/phish" },
          })
        );
        assert.equal(badRef.status, 403);

        // 7. Both Origin and Referer absent -> 403
        const missingBoth = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/media", {
            method: "POST",
          })
        );
        assert.equal(missingBoth.status, 403);

        // 8. Spoofed Host / X-Forwarded-Host does NOT trust evil.example
        const spoofedHostReq = new Request("https://happieecakez.vercel.app/api/admin/products", {
          method: "POST",
          headers: {
            Host: "evil.example",
            "X-Forwarded-Host": "evil.example",
            Origin: "https://evil.example",
          },
        });
        assert.equal(csrf.validateTrustedOrigin(spoofedHostReq).ok, false);

        // 9. GET admin read still allowed with valid session
        const getReq = await middleware(
          new NextRequest("https://happieecakez.vercel.app/api/admin/enquiries", {
            method: "GET",
          })
        );
        assert.equal(getReq.status, 200);
      }
    );

    // Fails closed in production if canonical origin env is completely absent
    await withEnv(
      {
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: undefined,
        SITE_URL: undefined,
        APP_URL: undefined,
        VERCEL_URL: undefined,
        VERCEL_PROJECT_PRODUCTION_URL: undefined,
        ADMIN_ALLOWED_ORIGINS: undefined,
      },
      async () => {
        const req = new Request("https://anything.example/api/admin/products", {
          method: "POST",
          headers: { Host: "anything.example", Origin: "https://anything.example" },
        });
        const res = csrf.validateTrustedOrigin(req);
        assert.equal(res.ok, false);
        assert.equal(res.status, 403);
      }
    );
  });

  it("does not block public enquiry submissions with admin CSRF checks", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/data/adminStore": {
        async recordPublicEnquiry() {},
      },
    });
    const enquiryRoute = loadModule("@/app/api/enquiries/route");

    const res = await enquiryRoute.POST(
      new Request("https://happieecakez.vercel.app/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.77",
        },
        body: JSON.stringify({
          customer_name: "Priya",
          phone: "9876543210",
          enquiry_type: "general",
          message: "Order enquiry",
        }),
      })
    );
    assert.equal(res.status, 200);
  });
});

describe("Phase D1B-15C — Admin Login Zod Validation & Log Privacy", () => {
  it("validates login schema strictly, masks failed email logs, never logs passwords, and preserves rate limits", async () => {
    const recordedLogs = [];
    const cookieOps = [];
    const { loadModule } = createModuleSandbox({
      "@/lib/security/auditLog": {
        async recordAuditLog(entry) {
          recordedLogs.push(entry);
        },
      },
      "next/headers": {
        async cookies() {
          return {
            set(c) {
              cookieOps.push({ op: "set", c });
            },
            delete(n) {
              cookieOps.push({ op: "delete", n });
            },
            get() {
              return undefined;
            },
          };
        },
      },
    });

    const authRoute = loadModule("@/app/api/admin/auth/route");

    await withEnv(
      {
        NODE_ENV: "development",
        ADMIN_EMAIL: "admin@happieecakez.com",
        ADMIN_PASSWORD: "SuperSecretPassword123!",
        SESSION_SECRET: "a_very_long_test_session_secret_0123456789",
      },
      async () => {
        const postAuth = (body, ip = "198.51.100.81") =>
          authRoute.POST(
            new Request("http://localhost:3000/api/admin/auth", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-forwarded-for": ip,
              },
              body: typeof body === "string" ? body : JSON.stringify(body),
            })
          );

        // 1. Invalid email -> 400
        assert.equal((await postAuth({ email: "not-an-email", password: "secret" })).status, 400);

        // 2. Missing password -> 400
        assert.equal((await postAuth({ email: "admin@happieecakez.com", password: "" })).status, 400);

        // 3. Oversized email (>120) -> 400
        assert.equal(
          (await postAuth({ email: `${"a".repeat(115)}@example.com`, password: "secret" })).status,
          400
        );

        // 4. Oversized password (>200) -> 400
        assert.equal(
          (await postAuth({ email: "admin@happieecakez.com", password: "x".repeat(201) })).status,
          400
        );

        // 5. Unexpected field (.strict()) -> 400
        assert.equal(
          (await postAuth({ email: "admin@happieecakez.com", password: "secret", extra: 1 })).status,
          400
        );

        // 6. Rate limit is NOT bypassed by validation failures (6th request on same IP -> 429)
        const rlRes = await postAuth("{malformed-json");
        assert.equal(rlRes.status, 429);

        // 7. Malformed JSON on fresh IP -> 400
        const badJson = await postAuth("{malformed-json", "198.51.100.82");
        assert.equal(badJson.status, 400);

        // 8. Wrong password -> 401, masked email logged, password NOT in logs
        const wrongPass = "WrongSecretPass999";
        const r401 = await postAuth(
          { email: "  Attacker@Example.com  ", password: wrongPass },
          "198.51.100.83"
        );
        assert.equal(r401.status, 401);
        const failLog = recordedLogs.find((l) => l.action === "admin_login_failed");
        assert.ok(failLog);
        assert.equal(failLog.details.attemptedEmail, "a***@example.com");
        assert.equal(JSON.stringify(recordedLogs).includes(wrongPass), false);
        assert.equal(JSON.stringify(recordedLogs).includes("Attacker@Example.com"), false);

        // 9. Valid login -> 200, sets HttpOnly SameSite=Lax cookie, password NOT in logs
        const r200 = await postAuth(
          { email: "admin@happieecakez.com", password: "SuperSecretPassword123!" },
          "198.51.100.84"
        );
        assert.equal(r200.status, 200);
        assert.equal(cookieOps.length, 1);
        assert.equal(cookieOps[0].c.httpOnly, true);
        assert.equal(cookieOps[0].c.sameSite, "lax");
        assert.equal(JSON.stringify(recordedLogs).includes("SuperSecretPassword123!"), false);
      }
    );
  });
});
