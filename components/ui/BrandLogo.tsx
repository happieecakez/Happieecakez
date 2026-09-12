"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  variant?: "navbar" | "mobile-navbar" | "footer" | "splash" | "admin" | "icon";
  className?: string;
  asLink?: boolean;
  priority?: boolean;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "navbar",
  className,
  asLink = true,
  priority = false,
  showTagline = false,
}) => {
  const [imageError, setImageError] = useState(false);

  // Dimension presets based on design specifications
  const getDimensions = () => {
    switch (variant) {
      case "mobile-navbar":
        return { width: 38, height: 38, className: "w-[38px] h-[38px]" };
      case "footer":
        return { width: 68, height: 68, className: "w-[68px] h-[68px]" };
      case "splash":
        return { width: 140, height: 140, className: "w-[120px] h-[120px] sm:w-[150px] sm:h-[150px]" };
      case "admin":
        return { width: 52, height: 52, className: "w-[52px] h-[52px]" };
      case "icon":
        return { width: 32, height: 32, className: "w-[32px] h-[32px]" };
      case "navbar":
      default:
        return { width: 44, height: 44, className: "w-[42px] h-[42px] sm:w-[46px] sm:h-[46px]" };
    }
  };

  const dims = getDimensions();

  const logoGraphic = (
    <div className={cn("relative inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-full shadow-xs bg-[#FAF7F2] border border-cocoa-900/10 transition-transform duration-200 group-hover:scale-105",
          dims.className
        )}
      >
        {!imageError ? (
          <Image
            src="/brand/happiee-cakez-logo.jpg"
            alt="Happiee-Cakez"
            width={dims.width}
            height={dims.height}
            priority={priority || variant === "navbar" || variant === "splash"}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-cream-100 text-cocoa-950 font-serif font-bold text-xs">
            HC
          </div>
        )}
      </div>

      {showTagline && (
        <div className="flex flex-col justify-center">
          <span className="font-serif font-bold text-base sm:text-lg text-cocoa-950 tracking-tight leading-none">
            Happiee-Cakez
          </span>
          <span className="text-[9px] uppercase tracking-widest text-cocoa-700/80 font-medium mt-0.5">
            Your Daily Dose of Happiness
          </span>
        </div>
      )}
    </div>
  );

  if (asLink) {
    return (
      <Link
        href="/"
        prefetch={true}
        aria-label="Happiee-Cakez — Home"
        className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-700 focus-visible:ring-offset-2 rounded-full"
      >
        {logoGraphic}
      </Link>
    );
  }

  return logoGraphic;
};
