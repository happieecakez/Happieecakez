"use client";

import React, { useState } from "react";
import { Copy, Check, ExternalLink, X } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { RibbonBow } from "@/components/ui/BrandFlourishes";

interface WhatsAppFallbackModalProps {
  isOpen: boolean;
  message: string;
  url: string;
  onClose: () => void;
}

export const WhatsAppFallbackModal: React.FC<WhatsAppFallbackModalProps> = ({
  isOpen,
  message,
  url,
  onClose,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback manual copy
      const textarea = document.createElement("textarea");
      textarea.value = message;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fallback-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-950/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg bg-cream-50 rounded-3xl p-6 sm:p-8 border border-cocoa-900/20 shadow-boutique space-y-5 animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 text-cocoa-700/60 hover:text-cocoa-950 p-1.5 rounded-full hover:bg-cream-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <RibbonBow className="w-7 h-4 text-cocoa-900" />
          <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-700">
            Direct Bakery Enquiry
          </span>
        </div>

        <div className="space-y-1.5">
          <h3
            id="fallback-modal-title"
            className="font-serif text-2xl text-cocoa-950 font-normal"
          >
            Your enquiry is ready
          </h3>
          <p className="text-xs text-cocoa-800/80 leading-relaxed">
            If WhatsApp didn&apos;t open automatically on your device, you can copy your prefilled message or open the chat again below.
          </p>
        </div>

        {/* Message Container */}
        <div className="relative bg-parchment-light rounded-2xl p-4 border border-cocoa-900/15 max-h-56 overflow-y-auto">
          <pre className="text-xs font-sans text-cocoa-950 whitespace-pre-wrap leading-relaxed select-all">
            {message}
          </pre>
        </div>

        {/* Direct Contact Reference */}
        <p className="text-[11px] text-cocoa-700/80">
          WhatsApp number: <strong>{BUSINESS_CONFIG.phoneDisplay}</strong> ({BUSINESS_CONFIG.name})
        </p>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-900 bg-cream-100 hover:bg-cream-200 border border-cocoa-900/20 transition-all cursor-pointer shadow-xs"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-sage-700" />
                <span className="text-sage-800">Message Copied ✓</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-cocoa-700" />
                <span>Copy Message</span>
              </>
            )}
          </button>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#25D366] hover:bg-[#20bd5a] transition-all shadow-soft"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open WhatsApp Again</span>
          </a>
        </div>
      </div>
    </div>
  );
};
