import type { Plugin, ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export function devApiPlugin(): Plugin {
  return {
    name: "happiee-cakez-dev-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const urlPath = req.url || "/";
        const pathname = urlPath.split("?")[0];

        if (
          !pathname.startsWith("/api/") &&
          pathname !== "/sitemap.xml" &&
          pathname !== "/robots.txt"
        ) {
          return next();
        }

        try {
          const mod = await server.ssrLoadModule("/server/apiRouter.ts");
          const method = (req.method || "GET").toUpperCase();
          const body =
            method === "GET" || method === "HEAD" ? undefined : await readBody(req);

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (Array.isArray(v)) {
              v.forEach((item) => headers.append(k, item));
            } else if (v !== undefined) {
              headers.set(k, v);
            }
          }

          const host = req.headers.host || "localhost:5173";
          const webReq = new Request(`http://${host}${urlPath}`, {
            method,
            headers,
            body: body ? new Uint8Array(body) : undefined,
          });

          const webRes: Response = await mod.handleApiRequest(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((value, key) => {
            if (key.toLowerCase() === "set-cookie") return;
            res.setHeader(key, value);
          });
          const setCookies =
            typeof (webRes.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie === "function"
              ? (webRes.headers as unknown as { getSetCookie: () => string[] }).getSetCookie()
              : [];
          if (setCookies.length > 0) {
            res.setHeader("Set-Cookie", setCookies);
          }

          const arrBuf = await webRes.arrayBuffer();
          res.end(Buffer.from(arrBuf));
        } catch (err) {
          console.error("[Vite Dev API Error]", err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Internal API error" }));
        }
      });
    },
  };
}
