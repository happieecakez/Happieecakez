import React from "react";
import { Link as RouterLink, type LinkProps as RouterLinkProps } from "react-router-dom";

type HrefObject = {
  pathname?: string;
  query?: Record<string, string | number | boolean | undefined>;
  hash?: string;
};

export interface NextLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string | HrefObject;
  replace?: boolean;
  prefetch?: boolean;
  scroll?: boolean;
  shallow?: boolean;
}

function resolveHref(href: string | HrefObject): string {
  if (typeof href === "string") return href;
  const pathname = href.pathname || "/";
  const params = new URLSearchParams();
  if (href.query) {
    Object.entries(href.query).forEach(([k, v]) => {
      if (v !== undefined) params.set(k, String(v));
    });
  }
  const search = params.toString();
  const hash = href.hash ? (href.hash.startsWith("#") ? href.hash : `#${href.hash}`) : "";
  return `${pathname}${search ? `?${search}` : ""}${hash}`;
}

const Link = React.forwardRef<HTMLAnchorElement, NextLinkProps>(
  ({ href, replace, prefetch: _prefetch, scroll: _scroll, shallow: _shallow, ...rest }, ref) => {
    const resolved = resolveHref(href);
    const isExternal =
      resolved.startsWith("http://") ||
      resolved.startsWith("https://") ||
      resolved.startsWith("mailto:") ||
      resolved.startsWith("tel:");

    if (isExternal || rest.target === "_blank") {
      return <a ref={ref} href={resolved} {...rest} />;
    }

    return (
      <RouterLink
        ref={ref}
        to={resolved}
        replace={replace}
        {...(rest as Omit<RouterLinkProps, "to" | "replace">)}
      />
    );
  }
);

Link.displayName = "Link";

export default Link;
