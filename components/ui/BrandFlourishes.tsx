import React from "react";
import { cn } from "@/lib/utils";

/**
 * Handcrafted Ribbon Bow Motif
 * Directly inspired by the Happiee-Cakez brand poster top ribbon.
 */
export const RibbonBow: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 100 48"
    fill="currentColor"
    className={cn("w-16 h-8 text-cocoa-900 inline-block", className)}
    aria-hidden="true"
  >
    {/* Center knot */}
    <ellipse cx="50" cy="22" rx="7" ry="6" />
    {/* Left loop */}
    <path
      d="M45 20 C35 10, 18 8, 14 18 C10 27, 24 33, 44 24 Z"
      fillOpacity="0.95"
    />
    <path
      d="M44 22 C32 15, 22 15, 20 20 C18 24, 28 28, 43 23 Z"
      fill="#FBF9F5"
      fillOpacity="0.3"
    />
    {/* Right loop */}
    <path
      d="M55 20 C65 10, 82 8, 86 18 C90 27, 76 33, 56 24 Z"
      fillOpacity="0.95"
    />
    <path
      d="M56 22 C68 15, 78 15, 80 20 C82 24, 72 28, 57 23 Z"
      fill="#FBF9F5"
      fillOpacity="0.3"
    />
    {/* Left Ribbon Tail */}
    <path
      d="M47 26 C43 36, 32 44, 24 47 C28 41, 35 34, 45 28 Z"
    />
    {/* Right Ribbon Tail */}
    <path
      d="M53 26 C57 36, 68 44, 76 47 C72 41, 65 34, 55 28 Z"
    />
  </svg>
);

/**
 * Botanical Cocoa Pod Line Engraving
 * Drawn in delicate botanical artisan style as seen in the poster corners.
 */
export const CocoaPodBotanical: React.FC<{ className?: string; orientation?: "left" | "right" }> = ({
  className,
  orientation = "right",
}) => (
  <svg
    viewBox="0 0 160 200"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn(
      "w-28 h-36 pointer-events-none opacity-25 text-cocoa-700",
      orientation === "left" && "-scale-x-100",
      className
    )}
    aria-hidden="true"
  >
    {/* Branch & leaves */}
    <path d="M40 10 C60 40, 90 60, 110 90" strokeWidth="1.5" />
    <path d="M70 40 C95 25, 130 30, 145 55 C120 70, 85 65, 70 40 Z" />
    <path d="M85 43 Q110 48 135 53" strokeDasharray="1 3" />

    {/* Cocoa Pod Outline */}
    <path
      d="M105 85 C140 100, 155 140, 130 175 C110 200, 75 190, 60 160 C45 130, 70 95, 105 85 Z"
      strokeWidth="1.8"
    />

    {/* Cocoa Pod Ribs / Segments */}
    <path d="M103 87 C125 110, 130 145, 115 178" />
    <path d="M92 92 C105 120, 105 155, 90 180" />
    <path d="M78 105 C80 130, 80 155, 70 172" />

    {/* Pod Husk Texture */}
    <circle cx="108" cy="130" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="118" cy="142" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="98" cy="150" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="85" cy="135" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

/**
 * 8-Point Sparkle Icon from Poster
 */
export const BrandSparkle: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={cn("w-4 h-4 text-cocoa-800 shrink-0", className)}
    aria-hidden="true"
  >
    <path d="M12 0L14 9L23 12L14 15L12 24L10 15L1 12L10 9L12 0Z" />
  </svg>
);

export default RibbonBow;
