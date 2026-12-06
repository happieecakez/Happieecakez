import { useMemo, useCallback } from "react";
import {
  useLocation,
  useNavigate,
  useParams as useRRParams,
  useSearchParams as useRRSearchParams,
} from "react-router-dom";

export function usePathname(): string {
  const { pathname } = useLocation();
  return pathname;
}

export function useSearchParams(): URLSearchParams {
  const [searchParams] = useRRSearchParams();
  return searchParams;
}

export function useParams<
  T extends Record<string, string | undefined> = Record<string, string>
>(): T {
  return useRRParams() as T;
}

export function useRouter() {
  const navigate = useNavigate();

  const push = useCallback(
    (href: string) => {
      navigate(href);
    },
    [navigate]
  );

  const replace = useCallback(
    (href: string) => {
      navigate(href, { replace: true });
    },
    [navigate]
  );

  const back = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  const forward = useCallback(() => {
    navigate(1);
  }, [navigate]);

  const refresh = useCallback(() => {
    window.dispatchEvent(new CustomEvent("happiee:router-refresh"));
  }, []);

  const prefetch = useCallback((_href: string) => {
    // Vite chunks are loaded on demand; no-op shim for Next.js prefetch
  }, []);

  return useMemo(
    () => ({
      push,
      replace,
      back,
      forward,
      refresh,
      prefetch,
    }),
    [push, replace, back, forward, refresh, prefetch]
  );
}

export function redirect(url: string): never {
  if (typeof window !== "undefined") {
    window.location.replace(url);
  }
  throw new Error(`NEXT_REDIRECT:${url}`);
}

export function notFound(): never {
  throw new Error("NEXT_NOT_FOUND");
}
