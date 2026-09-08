import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "cocoa" | "sage" | "blush" | "cream" | "outline";
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "cocoa",
  children,
  ...props
}) => {
  const variantStyles = {
    cocoa: "bg-cocoa-900 text-cream-50 border-transparent",
    sage: "bg-sage-100 text-sage-800 border-sage-300/50",
    blush: "bg-blush-100 text-blush-900 border-blush-200",
    cream: "bg-cream-200/80 text-cocoa-900 border-cream-300",
    outline: "bg-transparent text-cocoa-800 border-cocoa-800/20",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center text-[11px] font-medium tracking-wider uppercase px-2.5 py-0.5 rounded-full border shadow-xs transition-colors",
        variantStyles,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
