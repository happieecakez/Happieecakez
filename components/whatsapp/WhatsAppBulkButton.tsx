"use client";

import React, { useState } from "react";
import { Users } from "lucide-react";
import { BulkEnquiryModal } from "./BulkEnquiryModal";
import { cn } from "@/lib/utils";

export interface WhatsAppBulkButtonProps {
  children?: React.ReactNode;
  variant?: "primary" | "secondary" | "subtle";
  size?: "sm" | "md" | "lg";
  className?: string;
  showIcon?: boolean;
  sourcePage?: string;
}

export const WhatsAppBulkButton: React.FC<WhatsAppBulkButtonProps> = ({
  children = "Enquire for Bulk / Events",
  variant = "secondary",
  size = "md",
  className,
  showIcon = true,
  sourcePage = "bulk_button",
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-700";

  const sizeStyles = {
    sm: "text-xs px-3.5 py-2 gap-1.5",
    md: "text-sm px-5 py-2.5 gap-2",
    lg: "text-base px-7 py-3.5 gap-2.5",
  }[size];

  const variantStyles = {
    primary:
      "bg-[#25D366] text-white hover:bg-[#20bd5a] active:bg-[#1caa51] shadow-soft hover:shadow-elevated",
    secondary:
      "bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 border border-cocoa-900 shadow-soft hover:shadow-elevated",
    subtle:
      "bg-cream-100 text-cocoa-900 border border-cocoa-900/15 hover:bg-cream-200 shadow-xs",
  }[variant];

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(baseStyles, sizeStyles, variantStyles, className)}
      >
        {showIcon && <Users className="w-4 h-4 shrink-0" />}
        <span>{children}</span>
      </button>

      <BulkEnquiryModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        sourcePage={sourcePage}
      />
    </>
  );
};
