import { AsyncLocalStorage } from "node:async_hooks";

export interface CookieEntry {
  name: string;
  value: string;
  options?: {
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "lax" | "strict" | "none" | boolean;
    path?: string;
    maxAge?: number;
  };
}

interface CookieContext {
  incoming: Map<string, string>;
  outgoing: CookieEntry[];
}

const cookieStorage = new AsyncLocalStorage<CookieContext>();

function parseCookieHeader(header: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!header) return map;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    try {
      map.set(name, decodeURIComponent(rawVal));
    } catch {
      map.set(name, rawVal);
    }
  }
  return map;
}

function serializeSetCookie(entry: CookieEntry): string {
  const parts = [`${entry.name}=${encodeURIComponent(entry.value)}`];
  const opts = entry.options || {};
  parts.push(`Path=${opts.path || "/"}`);
  if (opts.maxAge !== undefined) parts.push(`Max-Age=${Math.floor(opts.maxAge)}`);
  if (opts.httpOnly) parts.push("HttpOnly");
  if (opts.secure) parts.push("Secure");
  if (opts.sameSite) {
    const val = opts.sameSite === true ? "Strict" : String(opts.sameSite);
    parts.push(`SameSite=${val.charAt(0).toUpperCase() + val.slice(1)}`);
  }
  return parts.join("; ");
}

export async function runWithRequestCookies(
  req: Request,
  fn: () => Promise<Response>
): Promise<Response> {
  const ctx: CookieContext = {
    incoming: parseCookieHeader(req.headers.get("cookie")),
    outgoing: [],
  };
  const res = await cookieStorage.run(ctx, fn);
  if (ctx.outgoing.length === 0) return res;

  const headers = new Headers(res.headers);
  for (const entry of ctx.outgoing) {
    headers.append("Set-Cookie", serializeSetCookie(entry));
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

export async function cookies() {
  const ctx = cookieStorage.getStore();
  return {
    get(name: string) {
      const val = ctx?.incoming.get(name);
      return val !== undefined ? { name, value: val } : undefined;
    },
    getAll() {
      if (!ctx) return [];
      return Array.from(ctx.incoming.entries()).map(([name, value]) => ({
        name,
        value,
      }));
    },
    set(
      nameOrObj:
        | string
        | {
            name: string;
            value: string;
            httpOnly?: boolean;
            secure?: boolean;
            sameSite?: "lax" | "strict" | "none" | boolean;
            path?: string;
            maxAge?: number;
          },
      value?: string,
      options?: CookieEntry["options"]
    ) {
      if (!ctx) return;
      if (typeof nameOrObj === "string") {
        ctx.outgoing.push({ name: nameOrObj, value: value || "", options });
      } else {
        const { name, value: val, ...rest } = nameOrObj;
        ctx.outgoing.push({ name, value: val, options: rest });
      }
    },
    delete(name: string) {
      if (!ctx) return;
      ctx.outgoing.push({
        name,
        value: "",
        options: { path: "/", maxAge: 0, httpOnly: true },
      });
    },
  };
}

export class NextRequest extends Request {
  nextUrl: URL;
  cookies: {
    get: (name: string) => { name: string; value: string } | undefined;
  };

  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(input, init);
    const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    this.nextUrl = new URL(urlStr, "http://localhost");
    const parsed = parseCookieHeader(this.headers.get("cookie"));
    this.cookies = {
      get: (name: string) => {
        const val = parsed.get(name);
        return val !== undefined ? { name, value: val } : undefined;
      },
    };
  }
}

export const NextResponse = {
  json(data: unknown, init?: ResponseInit) {
    const headers = new Headers(init?.headers);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json; charset=utf-8");
    }
    return new Response(JSON.stringify(data), {
      ...init,
      headers,
    });
  },
  next() {
    return new Response(null, { status: 200 });
  },
  redirect(url: string | URL, status = 307) {
    return Response.redirect(url, status);
  },
};

export function revalidatePath(_path: string, _type?: "layout" | "page") {
  // No-op outside Next.js ISR runtime
}

export function revalidateTag(_tag: string) {
  // No-op outside Next.js ISR runtime
}

export function unstable_cache<T extends (...args: never[]) => Promise<unknown>>(
  cb: T,
  _keyParts?: string[],
  _options?: { revalidate?: number | false; tags?: string[] }
): T {
  return cb;
}
