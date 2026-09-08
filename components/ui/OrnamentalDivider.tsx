import React from "react";
import { cn } from "@/lib/utils";

interface OrnamentalDividerProps {
  className?: string;
  variant?: "cocoa" | "cream" | "gold";
}

export const OrnamentalDivider: React.FC<OrnamentalDividerProps> = ({
  className,
  variant = "cocoa",
}) => {
  const colorClass = {
    cocoa: "text-cocoa-700/60 border-cocoa-700/25",
    cream: "text-cream-300 border-cream-400/30",
    gold: "text-gold-500 border-gold-400/40",
  }[variant];

  return (
    <div
      role="separator"
      aria-hidden="true"
      className={cn("flex items-center justify-center my-6 gap-3 select-none", colorClass, className)}
    >
      <span className="h-px flex-1 max-w-[80px] sm:max-w-[120px] bg-current opacity-30" />
      {/* Cacao bean & delicate leaf motif from Happiee-Cakez poster */}
      <svg
        className="w-4 h-4 text-current shrink-0 fill-current opacity-70"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 2C7.5 2 3.8 5.7 3.8 10.2C3.8 15.6 7.8 20.3 12 22C16.2 20.3 20.2 15.6 20.2 10.2C20.2 5.7 16.5 2 12 2ZM12 19.8C8.8 18.2 5.8 14.3 5.8 10.2C5.8 6.8 8.6 4 12 4C15.4 4 18.2 6.8 18.2 10.2C18.2 14.3 15.2 18.2 12 19.8Z" />
        <path d="M12 5.5C10.2 7.2 9.2 9.6 9.2 12.2C9.2 14.8 10.2 17.2 12 18.9C13.8 17.2 14.8 14.8 14.8 12.2C14.8 9.6 13.8 7.2 12 5.5Z" />
      </svg>
      <span className="h-px flex-1 max-w-[80px] sm:max-w-[120px] bg-current opacity-30" />
    </div>
  );
};
