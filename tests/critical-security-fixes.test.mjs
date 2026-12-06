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

describe("Phase D1B-15A — JSON-LD XSS Escaping", () => {
  it("escapes </script>, HTML characters, and line separators while preserving valid JSON", () => {
    const { loadModule } = createModuleSandbox();
    const helpers = loadModule("@/lib/seo/helpers");
    const { JsonLd } = loadModule("@/components/seo/JsonLd");

    const xssPayload = "</script><script>alert(1)</script> & \u2028\u2029 end";
    const serialized = helpers.serializeJsonLd({
      "@context": "https://schema.org",
      name: xssPayload,
    });

    assert.ok(serialized);
    assert.equal(serialized.includes("<"), false);
    assert.equal(serialized.includes(">"), false);
    assert.equal(serialized.includes("&"), false);
    assert.equal(serialized.includes("\u2028"), false);
    assert.equal(serialized.includes("\u2029"), false);
    assert.ok(serialized.includes("\\u003c/script\\u003e"));
    assert.ok(serialized.includes("\\u0026"));
    assert.ok(serialized.includes("\\u2028"));
    assert.ok(serialized.includes("\\u2029"));

    const parsed = JSON.parse(serialized);
    assert.equal(parsed.name, xssPayload);

    const element = JsonLd({ schema: { "@context": "https://schema.org", name: xssPayload } });
    assert.ok(element);
    assert.equal(element.type, "script");
    assert.equal(element.props.type, "application/ld+json");
    assert.equal(element.props.dangerouslySetInnerHTML.__html, serialized);
  });

  it("safely serializes malicious product titles, offer descriptions, and unicode", () => {
    const { loadModule } = createModuleSandbox();
    const helpers = loadModule("@/lib/seo/helpers");
    const structured = loadModule("@/lib/seo/structured-data");

    const productSchema = structured.generateProductSchema(
      {
        id: "p-xss",
        slug: "fudge-brownie",
        name: "Belgian Fudge </script><img src=x onerror=alert(1)> — ₹499 ✨",
        description: "Rich chocolate & hazelnuts <script>evil()</script>",
        price: 499,
        weightOptions: ["500g"],
        images: ["/images/fudge.jpg"],
        active: true,
      },
      { canonicalBaseUrl: "https://happieecakez.vercel.app" }
    );

    const out = helpers.serializeJsonLd(productSchema);
    assert.ok(out);
    assert.equal(out.includes("</script>"), false);
    assert.equal(out.includes("<img"), false);
    assert.equal(out.includes("&"), false);
    const decoded = JSON.parse(out);
    assert.ok(decoded.name.includes("₹499 ✨"));
    assert.equal(decoded["@type"], "Product");
    assert.equal(helpers.serializeJsonLd(null), null);
  });
});

describe("Phase D1B-15A — Bounded & Hardened Rate-Limit Fallback", () => {
  it("bounds fallback Map size, prunes expired entries first, and evicts oldest active keys", () => {
    const { loadModule } = createModuleSandbox();
    const rl = loadModule("@/lib/security/rateLimit");

    return withEnv({ RATE_LIMIT_FALLBACK_MAX_ENTRIES: "3" }, async () => {
      rl.clearFallbackStore();

      // Insert 1 expired entry (windowMs = -10) and 2 active entries
      rl.checkRateLimit("expired-key", 5, -10);
      rl.checkRateLimit("active-1", 5, 60_000);
      rl.checkRateLimit("active-2", 5, 60_000);
      assert.equal(rl.getFallbackStoreSize(), 3);

      // Adding active-3 should prune expired-key first instead of evicting active-1
      rl.checkRateLimit("active-3", 5, 60_000);
      assert.equal(rl.getFallbackStoreSize(), 3);

      // Touch active-1 so active-2 becomes oldest (LRU)
      const r1 = rl.checkRateLimit("active-1", 5, 60_000);
      assert.equal(r1.remaining, 3);

      // Adding active-4 must cap store at 3 and evict oldest (active-2)
      rl.checkRateLimit("active-4", 5, 60_000);
      assert.equal(rl.getFallbackStoreSize(), 3);

      // active-2 was evicted so its count resets to 1 (remaining = 4)
      const r2 = rl.checkRateLimit("active-2", 5, 60_000);
      assert.equal(r2.remaining, 4);
    });
  });

  it("preserves Redis-first behavior on success and handles Redis error/timeout safely", async () => {
    let behavior = "allow";
    class MockRatelimit {
      static slidingWindow() {
        return {};
      }
      async limit() {
        if (behavior === "allow") {
          return { success: true, remaining: 4, limit: 5, reset: Date.now() + 60_000 };
        }
        if (behavior === "deny") {
          return { success: false, remaining: 0, limit: 5, reset: Date.now() + 60_000 };
        }
        throw new Error("Simulated Redis connection failure: secret-internal-host");
      }
    }
    class MockRedis {}

    const { loadModule } = createModuleSandbox({
      "@upstash/ratelimit": { Ratelimit: MockRatelimit },
      "@upstash/redis": { Redis: MockRedis },
    });
    const rl = loadModule("@/lib/security/rateLimit");

    await withEnv(
      {
        NODE_ENV: "production",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "test-token",
      },
      async () => {
        const req = new Request("https://happieecakez.vercel.app/api/admin/auth", {
          headers: { "x-vercel-forwarded-for": "1.1.1.1, 203.0.113.9" },
        });
        assert.equal(rl.getClientIp(req), "203.0.113.9");

        behavior = "allow";
        const okRes = await rl.enforcePolicyRateLimit(req, "admin_auth");
        assert.equal(okRes.success, true);
        assert.equal(okRes.mode, "distributed");

        behavior = "deny";
        const denyRes = await rl.enforcePolicyRateLimit(req, "admin_auth");
        assert.equal(denyRes.success, false);
        assert.equal(denyRes.mode, "distributed");

        // Redis failure on sensitive admin_auth in production -> fails closed (503)
        behavior = "throw";
        const unavailRes = await rl.enforcePolicyRateLimit(req, "admin_auth");
        assert.equal(unavailRes.success, false);
        assert.equal(unavailRes.mode, "unavailable");
        assert.equal(unavailRes.unavailable, true);
        const unavailHttp = rl.createRateLimitExceededResponse(unavailRes);
        assert.equal(unavailHttp.status, 503);
        const bodyText = await unavailHttp.text();
        assert.equal(bodyText.includes("secret-internal-host"), false);

        // Redis failure on public endpoint in production -> bounded local fallback
        const pubRes = await rl.enforcePolicyRateLimit(req, "public_homepage");
        assert.equal(pubRes.success, true);
        assert.equal(pubRes.mode, "fallback");
      }
    );
  });

  it("fails closed (503) on /api/admin/auth in production when Redis is unconfigured, while allowing dev fallback", async () => {
    const { loadModule } = createModuleSandbox({
      "@/lib/security/auditLog": {
        async recordAuditLog() {},
      },
      "next/headers": {
        async cookies() {
          return { set() {}, delete() {}, get() { return undefined; } };
        },
      },
    });

    const authRoute = loadModule("@/app/api/admin/auth/route");
    const rl = loadModule("@/lib/security/rateLimit");

    // Verify core policies remain intact
    assert.equal(rl.RATE_LIMIT_POLICIES.admin_auth.limit, 5);
    assert.equal(rl.RATE_LIMIT_POLICIES.admin_auth.sensitive, true);
    assert.equal(rl.RATE_LIMIT_POLICIES.enquiry.limit, 10);
    assert.equal(rl.RATE_LIMIT_POLICIES.enquiry.sensitive, false);

    // Production without Redis -> 503
    await withEnv(
      {
        NODE_ENV: "production",
        UPSTASH_REDIS_REST_URL: undefined,
        UPSTASH_REDIS_REST_TOKEN: undefined,
      },
      async () => {
        const req = new Request("https://happieecakez.vercel.app/api/admin/auth", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-vercel-forwarded-for": "198.51.100.44",
          },
          body: JSON.stringify({ email: "admin@happieecakez.com", password: "wrong" }),
        });
        const res = await authRoute.POST(req);
        assert.equal(res.status, 503);
        assert.ok(res.headers.get("Retry-After"));
      }
    );

    // Development without Redis -> bounded fallback allows request through to credential check (401)
    await withEnv(
      {
        NODE_ENV: "development",
        UPSTASH_REDIS_REST_URL: undefined,
        UPSTASH_REDIS_REST_TOKEN: undefined,
        ADMIN_PASSWORD: "correct-password",
      },
      async () => {
        const req = new Request("http://localhost:3000/api/admin/auth", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "198.51.100.45",
          },
          body: JSON.stringify({ email: "admin@happieecakez.com", password: "wrong" }),
        });
        const res = await authRoute.POST(req);
        assert.equal(res.status, 401);
      }
    );
  });
});
