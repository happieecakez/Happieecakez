import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "blush" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
  isExternal?: boolean;
  prefetch?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", href, isExternal, prefetch = true, children, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-full tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer";

    const sizeStyles = {
      sm: "text-xs px-4 py-2 gap-1.5",
      md: "text-sm px-6 py-3 gap-2",
      lg: "text-base px-8 py-3.5 gap-2.5",
    }[size];

    const variantStyles = {
      primary:
        "bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 active:bg-cocoa-950 shadow-soft hover:shadow-elevated",
      secondary:
        "bg-cream-100 text-cocoa-900 border border-cocoa-800/15 hover:bg-cream-200 hover:border-cocoa-800/30",
      outline:
        "border border-cocoa-900/30 text-cocoa-900 bg-transparent hover:bg-cocoa-900/5 hover:border-cocoa-900/60",
      blush:
        "bg-blush-200 text-cocoa-950 hover:bg-blush-300 border border-blush-300/60 shadow-soft",
      ghost:
        "text-cocoa-900 hover:bg-cocoa-900/5",
    }[variant];

    const combinedClasses = cn(baseStyles, sizeStyles, variantStyles, className);

    if (href) {
      if (isExternal) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={combinedClasses}
          >
            {children}
          </a>
        );
      }
      return (
        <Link href={href} prefetch={prefetch} className={combinedClasses}>
          {children}
        </Link>
      );
    }

    return (
      <button ref={ref} className={combinedClasses} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
