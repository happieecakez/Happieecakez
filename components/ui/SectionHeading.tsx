import React from "react";
import { cn } from "@/lib/utils";
import { OrnamentalDivider } from "./OrnamentalDivider";
import { BrandSparkle } from "./BrandFlourishes";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left" | "right";
  showDivider?: boolean;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = "center",
  showDivider = true,
  className,
}) => {
  const alignmentClass = {
    center: "text-center items-center mx-auto",
    left: "text-left items-start",
    right: "text-right items-end ml-auto",
  }[align];

  return (
    <div className={cn("flex flex-col max-w-2xl", alignmentClass, className)}>
      {eyebrow && (
        <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold tracking-widest uppercase text-cocoa-700/80">
          <BrandSparkle className="w-3 h-3 text-cocoa-700/60" />
          <span>{eyebrow}</span>
          <BrandSparkle className="w-3 h-3 text-cocoa-700/60" />
        </div>
      )}

      <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cocoa-950 font-normal tracking-tight leading-[1.15]">
        {title}
      </h2>

      {showDivider && (
        <OrnamentalDivider
          className={cn(
            "my-4",
            align === "left" && "justify-start mr-auto",
            align === "right" && "justify-end ml-auto"
          )}
        />
      )}

      {description && (
        <p className="text-cocoa-800/80 text-base sm:text-lg font-normal leading-relaxed mt-1">
          {description}
        </p>
      )}
    </div>
  );
};
