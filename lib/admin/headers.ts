export const ADMIN_NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, private, max-age=0",
  Pragma: "no-cache",
};

/**
 * Safely applies `ADMIN_NO_STORE_HEADERS` to a `Response` or `NextResponse`
 * without consuming/buffering streamed bodies or altering status/cookies.
 * Falls back to wrapping with cloned headers only if `response.headers` is immutable.
 */
export function withAdminNoStore<T extends Response>(response: T): T {
  try {
    for (const [key, value] of Object.entries(ADMIN_NO_STORE_HEADERS)) {
      response.headers.set(key, value);
    }
    return response;
  } catch {
    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(ADMIN_NO_STORE_HEADERS)) {
      headers.set(key, value);
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    }) as T;
  }
}
