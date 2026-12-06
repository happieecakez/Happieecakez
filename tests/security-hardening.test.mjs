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

function withEnv(vars, fn) {
  const saved = {};
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) {
      delete process.env[k];
    } else {
      process.env[k] = vars[k];
    }
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const k of Object.keys(vars)) {
        if (saved[k] === undefined) {
          delete process.env[k];
        } else {
          process.env[k] = saved[k];
        }
      }
    });
}

describe("Phase D1B-9 — Admin Passcode Removal & Supabase Fail-Closed Hardening", () => {
  it("enforces ADMIN_PASSWORD only, rejects ADMIN_SECRET_PASSCODE, and preserves HMAC session security", async () => {
    await withEnv(
      {
        ADMIN_EMAIL: "test-admin@example.com",
        ADMIN_PASSWORD: "local-test-password-1234",
        ADMIN_SECRET_PASSCODE: "legacy-passcode-should-not-work",
        SESSION_SECRET: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      },
      async () => {
        const { loadModule } = createModuleSandbox({
          "next/headers": { cookies: async () => ({ get: () => undefined }) },
          "@/lib/supabase/client": { getSupabaseClient: () => null },
        });
        const auth = loadModule("@/lib/admin/auth");

        // Legacy passcode export removed
        assert.equal(auth.verifyAdminPasscode, undefined);

        // Correct ADMIN_PASSWORD succeeds
        const valid = await auth.verifyAdminCredentials({
          email: "test-admin@example.com",
          password: "local-test-password-1234",
        });
        assert.equal(valid.valid, true);
        assert.equal(valid.email, "test-admin@example.com");

        // Incorrect password fails
        const wrong = await auth.verifyAdminCredentials({
          email: "test-admin@example.com",
          password: "wrong-password",
        });
        assert.equal(wrong.valid, false);

        // Legacy passcode with email fails
        const passcodeWithEmail = await auth.verifyAdminCredentials({
          email: "test-admin@example.com",
          password: "legacy-passcode-should-not-work",
        });
        assert.equal(passcodeWithEmail.valid, false);

        // Passcode-only without email fails
        const passcodeOnly = await auth.verifyAdminCredentials({
          password: "local-test-password-1234",
        });
        assert.equal(passcodeOnly.valid, false);

        // Valid HMAC session works
        const token = await auth.createAdminSessionToken("test-admin@example.com");
        assert.ok(token);
        const verified = await auth.verifyAdminSessionToken(token);
        assert.equal(verified.valid, true);
        assert.equal(verified.payload?.email, "test-admin@example.com");

        // Invalid signature rejected
        const tampered = `${token.split(".")[0]}.invalidSignature`;
        assert.equal((await auth.verifyAdminSessionToken(tampered)).valid, false);

        // Expired session rejected
        const expiredPayload = Buffer.from(
          JSON.stringify({
            email: "test-admin@example.com",
            role: "admin",
            iat: 1000,
            exp: 1001,
            jti: "12345678-1234-1234-1234-1234567890ab",
          })
        ).toString("base64url");
        assert.equal((await auth.verifyAdminSessionToken(`${expiredPayload}.sig`)).valid, false);

        // Missing ADMIN_PASSWORD fails closed even if ADMIN_SECRET_PASSCODE is set
        process.env.ADMIN_PASSWORD = "";
        const missingPw = await auth.verifyAdminCredentials({
          email: "test-admin@example.com",
          password: "legacy-passcode-should-not-work",
        });
        assert.equal(missingPw.valid, false);
      }
    );
  });

  it("Supabase server client succeeds in production with service key and fails closed when missing/blank", async () => {
    const createClientCalls = [];
    const mockSupabaseJs = {
      createClient(url, key, opts) {
        createClientCalls.push({ url, key, opts });
        return { __mockClient: true, keyUsed: key };
      },
    };

    // 1. Production with valid service-role key succeeds
    await withEnv(
      {
        NODE_ENV: "production",
        NEXT_PUBLIC_SUPABASE_URL: "https://test-project.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
      },
      async () => {
        const { loadModule } = createModuleSandbox({ "@supabase/supabase-js": mockSupabaseJs });
        const srv = loadModule("@/lib/supabase/server");
        assert.equal(srv.getSupabaseServerKey(), "test-service-role-key");
        const client = srv.getSupabaseServerClient();
        assert.ok(client);
        assert.equal(client.keyUsed, "test-service-role-key");
      }
    );

    // 2. Production without service-role key fails closed (no anon fallback)
    const prodErrors = [];
    const origError = console.error;
    console.error = (...args) => prodErrors.push(args.join(" "));
    try {
      await withEnv(
        {
          NODE_ENV: "production",
          NEXT_PUBLIC_SUPABASE_URL: "https://test-project.supabase.co",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: undefined,
        },
        async () => {
          const { loadModule } = createModuleSandbox({ "@supabase/supabase-js": mockSupabaseJs });
          const srv = loadModule("@/lib/supabase/server");
          assert.equal(srv.getSupabaseServerKey(), "");
          assert.equal(srv.getSupabaseServerClient(), null);
          assert.ok(prodErrors.some((m) => m.includes("SUPABASE_SERVICE_ROLE_KEY is required in production")));
        }
      );

      // 3. Production with blank/whitespace service-role key fails closed
      await withEnv(
        {
          NODE_ENV: "production",
          NEXT_PUBLIC_SUPABASE_URL: "https://test-project.supabase.co",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: "   ",
        },
        async () => {
          const { loadModule } = createModuleSandbox({ "@supabase/supabase-js": mockSupabaseJs });
          const srv = loadModule("@/lib/supabase/server");
          assert.equal(srv.getSupabaseServerKey(), "");
          assert.equal(srv.getSupabaseServerClient(), null);
        }
      );
    } finally {
      console.error = origError;
    }

    // 4. Development preserves anon-key fallback when service-role key is absent
    await withEnv(
      {
        NODE_ENV: "development",
        NEXT_PUBLIC_SUPABASE_URL: "https://test-project.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: undefined,
      },
      async () => {
        const { loadModule } = createModuleSandbox({ "@supabase/supabase-js": mockSupabaseJs });
        const srv = loadModule("@/lib/supabase/server");
        assert.equal(srv.getSupabaseServerKey(), "test-anon-key");
        const client = srv.getSupabaseServerClient();
        assert.ok(client);
        assert.equal(client.keyUsed, "test-anon-key");
      }
    );

    // 5. Public browser client remains unchanged (uses anon key)
    await withEnv(
      {
        NODE_ENV: "production",
        NEXT_PUBLIC_SUPABASE_URL: "https://test-project.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
      },
      async () => {
        const { loadModule } = createModuleSandbox({ "@supabase/supabase-js": mockSupabaseJs });
        const pub = loadModule("@/lib/supabase/client");
        const client = pub.getSupabaseClient();
        assert.ok(client);
        assert.equal(client.keyUsed, "test-anon-key");
      }
    );
  });
});
