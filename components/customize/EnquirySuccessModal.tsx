"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight, RotateCcw } from "lucide-react";
import { RibbonBow } from "@/components/ui/BrandFlourishes";

interface EnquirySuccessModalProps {
  isOpen: boolean;
  onEdit: () => void;
}

export const EnquirySuccessModal: React.FC<EnquirySuccessModalProps> = ({
  isOpen,
  onEdit,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-950/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-md bg-cream-50 rounded-3xl p-6 sm:p-8 border border-cocoa-900/20 shadow-boutique text-center space-y-6 animate-in zoom-in-95 duration-200">
        <div className="flex justify-center">
          <RibbonBow className="w-12 h-6 text-cocoa-900" />
        </div>

        {/* WhatsApp Notification Icon */}
        <div className="w-16 h-16 mx-auto rounded-full bg-[#25D366]/15 text-[#25D366] flex items-center justify-center ring-8 ring-[#25D366]/5">
          <MessageCircle className="w-8 h-8 fill-current" />
        </div>

        <div className="space-y-2">
          <h3
            id="success-modal-title"
            className="font-serif text-2xl text-cocoa-950 font-normal"
          >
            Your brownie request is ready!
          </h3>
          <p className="text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xs mx-auto">
            WhatsApp should now open so you can send your custom enquiry directly to Happiee-Cakez.
          </p>
        </div>

        <div className="p-3.5 bg-parchment-light rounded-xl border border-cocoa-900/10 text-xs text-cocoa-800 leading-relaxed text-left space-y-1">
          <p className="font-semibold text-cocoa-900">What happens next?</p>
          <p className="text-cocoa-700/80 text-[11px]">
            1. Simply hit Send in WhatsApp to share your prefilled configuration.
          </p>
          <p className="text-cocoa-700/80 text-[11px]">
            2. We review your request and confirm availability, price, and bake timing manually.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/brownies"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft"
          >
            <span>Back to Brownies</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={onEdit}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-900 bg-cream-100 hover:bg-cream-200 border border-cocoa-900/20 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Edit My Brownie</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnquirySuccessModal;
