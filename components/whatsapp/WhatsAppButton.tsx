"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Loader2 } from "lucide-react";
import { WhatsAppEnquiryPayload } from "@/lib/whatsapp/types";
import {
  generateWhatsAppMessage,
} from "@/lib/whatsapp/messageBuilder";
import {
  generateWhatsAppUrl,
  openWhatsApp,
  trackWhatsAppClick,
  submitEnquiryLead,
} from "@/lib/whatsapp/service";
import { WhatsAppFallbackModal } from "./WhatsAppFallbackModal";
import { cn } from "@/lib/utils";

export interface WhatsAppButtonProps {
  payload: WhatsAppEnquiryPayload;
  sourcePage?: string;
  customerName?: string;
  phone?: string;
  email?: string;
  preferredDate?: string;
  children?: React.ReactNode;
  variant?: "primary" | "secondary" | "subtle" | "floating";
  size?: "sm" | "md" | "lg";
  className?: string;
  showIcon?: boolean;
  onSuccess?: (enquiryId?: string) => void;
  onClick?: (e: React.MouseEvent) => void;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  payload,
  sourcePage = "website",
  customerName,
  phone,
  email,
  preferredDate,
  children = "Enquire on WhatsApp",
  variant = "primary",
  size = "md",
  className,
  showIcon = true,
  onSuccess,
  onClick,
}) => {
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [fallbackModalState, setFallbackModalState] = useState<{
    isOpen: boolean;
    message: string;
    url: string;
  }>({
    isOpen: false,
    message: "",
    url: "",
  });

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();

    // 1. Duplicate click protection: ignore if currently processing
    if (isProcessing) return;

    setIsProcessing(true);
    onClick?.(e);

    try {
      // 2. Generate structured message & click-to-chat URL
      const message = generateWhatsAppMessage(payload);
      const url = generateWhatsAppUrl(message);

      // 3. Fire analytics event
      trackWhatsAppClick(`whatsapp_${payload.type}_click`, {
        type: payload.type,
        source: sourcePage,
      });

      // 4. Background lead capture race (timeout after 600ms so user is never stalled)
      let enquiryId: string | undefined;
      const leadPromise = submitEnquiryLead({
        customer_name: customerName,
        phone,
        email,
        enquiry_type: payload.type,
        product_id:
          payload.type === "product"
            ? payload.data.productId
            : payload.type === "offer"
            ? payload.data.productName
            : undefined,
        product_name:
          payload.type === "product"
            ? payload.data.productName
            : payload.type === "offer"
            ? payload.data.productName
            : undefined,
        offer_id: payload.type === "offer" ? payload.data.offerId : undefined,
        offer_name:
          payload.type === "offer"
            ? payload.data.offerName
            : payload.type === "custom"
            ? payload.data.offerName
            : undefined,
        customization_data:
          payload.type === "custom"
            ? (payload.data as unknown as Record<string, unknown>)
            : undefined,
        message,
        preferred_date:
          preferredDate || (payload.type === "custom" ? payload.data.preferredDate : undefined),
        source_page: sourcePage,
      });

      const timeoutPromise = new Promise<{ success: boolean }>((resolve) =>
        setTimeout(() => resolve({ success: false }), 600)
      );

      const leadResult = await Promise.race([leadPromise, timeoutPromise]);
      if (leadResult && "id" in leadResult && leadResult.id) {
        enquiryId = leadResult.id;
      }

      // 5. Open WhatsApp
      const openResult = openWhatsApp(url);

      if (openResult.fallbackNeeded) {
        // Show fallback modal with copy message functionality
        setFallbackModalState({
          isOpen: true,
          message,
          url,
        });
      }

      onSuccess?.(enquiryId);
    } catch (err) {
      console.error("[WhatsAppButton] Error launching WhatsApp:", err);
      // Failsafe: fallback to opening URL directly
      const msg = generateWhatsAppMessage(payload);
      const fallbackUrl = generateWhatsAppUrl(msg);
      setFallbackModalState({
        isOpen: true,
        message: msg,
        url: fallbackUrl,
      });
    } finally {
      // Release lock after brief delay
      setTimeout(() => setIsProcessing(false), 800);
    }
  };

  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2";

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
    floating:
      "fixed bottom-6 right-6 z-40 bg-[#25D366] text-white hover:bg-[#20bd5a] shadow-boutique p-3.5 rounded-full hover:scale-105 active:scale-95",
  }[variant];

  const pathname = usePathname();

  if (variant === "floating") {
    if (pathname?.startsWith("/admin")) return null;

    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          disabled={isProcessing}
          aria-label="Enquire with Happiee-Cakez on WhatsApp"
          className={cn("relative", baseStyles, variantStyles, className)}
        >
          {/* Subtle online bakery activity dot */}
          <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75 duration-1000" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400 border border-white" />
          </span>

          {isProcessing ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <MessageCircle className="w-6 h-6 fill-current" />
          )}
          <span className="sr-only">Chat with us on WhatsApp</span>
        </button>

        <WhatsAppFallbackModal
          isOpen={fallbackModalState.isOpen}
          message={fallbackModalState.message}
          url={fallbackModalState.url}
          onClose={() => setFallbackModalState((s) => ({ ...s, isOpen: false }))}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isProcessing}
        aria-label={`WhatsApp: ${typeof children === "string" ? children : "Enquire on WhatsApp"}`}
        className={cn(
          baseStyles,
          sizeStyles,
          variantStyles,
          isProcessing && "opacity-80 cursor-wait",
          className
        )}
      >
        {isProcessing ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          showIcon && <MessageCircle className="w-4 h-4 shrink-0 fill-current" />
        )}
        <span>{isProcessing ? "Opening WhatsApp..." : children}</span>
      </button>

      <WhatsAppFallbackModal
        isOpen={fallbackModalState.isOpen}
        message={fallbackModalState.message}
        url={fallbackModalState.url}
        onClose={() => setFallbackModalState((s) => ({ ...s, isOpen: false }))}
      />
    </>
  );
};

export default WhatsAppButton;
