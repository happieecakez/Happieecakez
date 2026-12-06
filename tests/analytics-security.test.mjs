import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");

/**
 * Lightweight TypeScript + `@/` path-alias + mock loader using Node's `createRequire`
 * so we can unit-test Next.js TypeScript modules without touching production Supabase.
 */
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
        // Normalize `@/...` mock check on resolved relative path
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

describe("Phase C3A — Analytics Security Integration", () => {
  it("uses getSupabaseServerClient() and never getSupabaseClient() in recordServerEvent()", async () => {
    const insertedRows = [];
    let serverClientCalls = 0;
    let anonClientCalls = 0;

    const { loadModule } = createModuleSandbox({
      "@/lib/supabase/server": {
        getSupabaseServerClient() {
          serverClientCalls += 1;
          return {
            from(table) {
              assert.equal(table, "analytics_events");
              return {
                async insert(row) {
                  insertedRows.push(row);
                  return { error: null };
                },
              };
            },
          };
        },
      },
      "@/lib/supabase/client": {
        getSupabaseClient() {
          anonClientCalls += 1;
          throw new Error("getSupabaseClient() must not be called by recordServerEvent()");
        },
      },
    });

    const { recordServerEvent } = loadModule("@/lib/analytics/events");
    const ok = await recordServerEvent({
      eventName: "page_view",
      page: "/brownies",
      source: "nav",
      metadata: {
        category: "fudge",
        email: "secret@example.com",
        phone: "9999999999",
        token: "abc",
      },
    });

    assert.equal(ok, true);
    assert.equal(serverClientCalls, 1);
    assert.equal(anonClientCalls, 0);
    assert.equal(insertedRows.length, 1);
    assert.equal(insertedRows[0].event_name, "page_view");
    assert.equal(insertedRows[0].page, "/brownies");
    assert.equal(insertedRows[0].source, "nav");
    assert.deepEqual(insertedRows[0].metadata_safe, { category: "fudge" });
    assert.match(insertedRows[0].id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    assert.ok(typeof insertedRows[0].created_at === "string");
  });

  it("handles Supabase insert { error } and thrown errors gracefully without crashing or leaking DB errors", async () => {
    const warnings = [];
    const origWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(" "));

    try {
      // Case 1: Supabase returns { error }
      {
        const { loadModule } = createModuleSandbox({
          "@/lib/supabase/server": {
            getSupabaseServerClient() {
              return {
                from() {
                  return {
                    async insert() {
                      return {
                        error: {
                          code: "42501",
                          message: "permission denied for table analytics_events (sensitive details)",
                        },
                      };
                    },
                  };
                },
              };
            },
          },
        });
        const { recordServerEvent } = loadModule("@/lib/analytics/events");
        const ok = await recordServerEvent({ eventName: "view_product", productId: "p1" });
        assert.equal(ok, true);
        assert.ok(warnings.some((w) => w.includes("42501")));
        assert.ok(!warnings.some((w) => w.includes("sensitive details")));
      }

      // Case 2: Supabase throws an exception
      {
        const { loadModule } = createModuleSandbox({
          "@/lib/supabase/server": {
            getSupabaseServerClient() {
              return {
                from() {
                  return {
                    async insert() {
                      throw new Error("Network timeout");
                    },
                  };
                },
              };
            },
          },
        });
        const { recordServerEvent } = loadModule("@/lib/analytics/events");
        const ok = await recordServerEvent({ eventName: "offer_click", offerId: "o1" });
        assert.equal(ok, true);
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("POST /api/analytics accepts valid payloads, rejects malformed payloads, and enforces rate limiting", async () => {
    const insertedRows = [];

    const { loadModule } = createModuleSandbox({
      "@/lib/supabase/server": {
        getSupabaseServerClient() {
          return {
            from() {
              return {
                async insert(row) {
                  insertedRows.push(row);
                  return { error: null };
                },
              };
            },
          };
        },
      },
      "@/lib/supabase/client": {
        getSupabaseClient() {
          throw new Error("getSupabaseClient() must not be called");
        },
      },
    });

    const { POST } = loadModule("@/app/api/analytics/route");

    const makeReq = (body, ip = "203.0.113.10") =>
      new Request("http://localhost:3000/api/analytics", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": ip,
        },
        body: typeof body === "string" ? body : JSON.stringify(body),
      });

    // 1. Valid payload
    const validRes = await POST(
      makeReq({ eventName: "customizer_open", page: "/customize", source: "customizer_page" })
    );
    assert.equal(validRes.status, 200);
    const validJson = await validRes.json();
    assert.equal(validJson.success, true);
    assert.equal(insertedRows.length, 1);

    // 2. Malformed eventName
    const badEventRes = await POST(makeReq({ eventName: "arbitrary_evil_event", page: "/" }));
    assert.equal(badEventRes.status, 400);
    assert.equal(insertedRows.length, 1);

    // 3. Unknown extra field (.strict())
    const extraKeyRes = await POST(
      makeReq({ eventName: "page_view", page: "/", unexpected: "nope" })
    );
    assert.equal(extraKeyRes.status, 400);
    assert.equal(insertedRows.length, 1);

    // 4. Invalid JSON
    const badJsonRes = await POST(makeReq("{not-json"));
    assert.equal(badJsonRes.status, 400);
    assert.equal(insertedRows.length, 1);

    // 5. Rate limit enforcement (60/min for `analytics` policy) on isolated IP
    const rlIp = "203.0.113.99";
    for (let i = 0; i < 60; i += 1) {
      const res = await POST(makeReq({ eventName: "page_view", page: "/" }, rlIp));
      assert.equal(res.status, 200, `Request ${i + 1} should succeed`);
    }
    const limitedRes = await POST(makeReq({ eventName: "page_view", page: "/" }, rlIp));
    assert.equal(limitedRes.status, 429);
    assert.ok(limitedRes.headers.get("retry-after"));
    // Total inserts: 1 (initial valid) + 60 (rate limit loop) = 61 (not 62)
    assert.equal(insertedRows.length, 61);
  });

  it("enforces client/server boundary: no 'use client' file imports server supabase or events.ts", () => {
    const dirs = ["app", "components", "lib", "server", "src"]
      .map((d) => path.join(ROOT, d))
      .filter((d) => fs.existsSync(d));

    const clientFiles = [];
    function walk(dir) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx)$/.test(entry.name)) {
          const head = fs.readFileSync(full, "utf8").slice(0, 200);
          if (/["']use client["']/.test(head)) {
            clientFiles.push(full);
          }
        }
      }
    }
    dirs.forEach(walk);

    assert.ok(clientFiles.length > 0, "Expected at least one 'use client' file");

    for (const file of clientFiles) {
      const content = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(
        content,
        /lib\/supabase\/server|lib\/analytics\/events|getSupabaseServerClient|SUPABASE_SERVICE_ROLE_KEY/,
        `Client file ${path.relative(ROOT, file)} must not reference server-only modules or keys`
      );
    }

    const eventsSrc = fs.readFileSync(path.join(ROOT, "lib/analytics/events.ts"), "utf8");
    assert.match(eventsSrc, /^import\s+["']server-only["'];/);
    assert.doesNotMatch(eventsSrc, /getSupabaseClient/);
    assert.match(eventsSrc, /getSupabaseServerClient/);
  });
});
