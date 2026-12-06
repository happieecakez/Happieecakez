import React from "react";
import { cn } from "@/lib/utils";

type BackdropVariant = "page-frame" | "customize" | "offers";

const BACKDROP_IMAGES: Record<BackdropVariant, string> = {
  "page-frame": "/images/backgrounds/page-frame-background.jpg",
  customize: "/images/backgrounds/customize-background.jpg",
  offers: "/images/backgrounds/offers-background.jpg",
};

interface BakeryPageBackdropProps {
  children: React.ReactNode;
  variant?: BackdropVariant;
  className?: string;
}

/**
 * Consistent warm cream/peach backdrop using the custom-generated
 * bakery edge-frame background assets.
 */
export const BakeryPageBackdrop: React.FC<BakeryPageBackdropProps> = ({
  children,
  variant = "page-frame",
  className,
}) => {
  const imageUrl = BACKDROP_IMAGES[variant];

  return (
    <div
      className={cn(
        "relative min-h-screen bg-[#FBF9F5] bg-no-repeat bg-cover bg-center overflow-x-hidden",
        className
      )}
      style={{ backgroundImage: `url('${imageUrl}')` }}
    >
      {/* Soft central readability veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,249,245,0.92)_42%,rgba(251,249,245,0.3)_100%)]"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};
