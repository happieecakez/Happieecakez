"use client";

import React from "react";
import { Sparkles, Wand2, RefreshCw, MessageCircle } from "lucide-react";
import { CompositionResult } from "@/lib/customizer/compositionEngine";
import { CompositionCanvas } from "./CompositionCanvas";

interface LiveBrowniePreviewProps {
  composition: CompositionResult;
  priceFormatted: string;
  isEnquiryOnly: boolean;
  isGeneratingRealistic?: boolean;
  hasGeneratedRealisticOnce?: boolean;
  onRequestRealisticPreview: () => void;
  onSendWhatsApp: () => void;
  className?: string;
}

export const LiveBrowniePreview: React.FC<LiveBrowniePreviewProps> = ({
  composition,
  priceFormatted,
  isEnquiryOnly,
  isGeneratingRealistic = false,
  hasGeneratedRealisticOnce = false,
  onRequestRealisticPreview,
  onSendWhatsApp,
  className = "",
}) => {
  return (
    <div className={`flex flex-col bg-cream-50/90 rounded-3xl border border-cocoa-900/12 shadow-boutique overflow-hidden ${className}`}>
      {/* 1. Header Bar */}
      <div className="px-5 py-3.5 bg-cream-100/80 border-b border-cocoa-900/8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="font-serif text-sm font-semibold text-cocoa-950 tracking-tight">
            Live Brownie Preview
          </h3>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-cream-50 border border-cocoa-900/10 text-cocoa-800">
          Real-time
        </span>
      </div>

      {/* 2. Large Visual Canvas */}
      <div className="p-3 sm:p-4">
        <CompositionCanvas
          composition={composition}
          isGeneratingRealistic={isGeneratingRealistic}
          onRequestRealisticPreview={onRequestRealisticPreview}
        />
      </div>

      {/* 3. Live Selections & Recipe Strip */}
      <div className="px-5 py-3.5 bg-cream-100/50 border-t border-cocoa-900/8 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[10px] uppercase font-bold tracking-widest text-cocoa-700/80">
            Current Recipe
          </span>
          <span className="font-semibold text-cocoa-950 text-right">
            {composition.shapeDescription}
          </span>
        </div>
        <p className="text-xs font-medium text-cocoa-900 leading-relaxed">
          {composition.activeIngredientsList.join(" • ")}
        </p>
      </div>

      {/* 4. Live Pricing & Primary Action Bar */}
      <div className="p-5 sm:p-6 bg-cream-50/95 border-t border-cocoa-900/10 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-cocoa-700/80 block">
              Estimated Price
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl sm:text-4xl font-bold text-cocoa-950 tracking-tight leading-none">
                {priceFormatted}
              </span>
              <span className="text-[11px] font-sans text-cocoa-600/80">
                (incl. all taxes)
              </span>
            </div>
          </div>
          {isEnquiryOnly ? (
            <span className="px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100/80 text-amber-950 border border-amber-300/60 shadow-xs">
              Price on Enquiry
            </span>
          ) : (
            <span className="hidden sm:inline-block px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-cream-100 text-cocoa-800 border border-cocoa-900/10">
              Live Bakery Quote
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onRequestRealisticPreview}
            disabled={isGeneratingRealistic}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold bg-cocoa-950 text-cream-50 hover:bg-cocoa-800 active:scale-[0.99] transition-all shadow-boutique cursor-pointer disabled:opacity-50"
          >
            {isGeneratingRealistic ? (
              <>
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                <span>Generating Preview...</span>
              </>
            ) : hasGeneratedRealisticOnce ? (
              <>
                <RefreshCw className="w-4 h-4 text-amber-300" />
                <span>Regenerate Preview</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 text-amber-300" />
                <span>Create Realistic Preview</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSendWhatsApp}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold text-white bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.99] transition-all shadow-soft cursor-pointer shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enquire on WhatsApp</span>
          </button>
        </div>

        <p className="text-[10px] text-cocoa-700/60 text-center italic">
          * Freshly baked with 100% Belgian couverture chocolate. Availability confirmed on WhatsApp.
        </p>
      </div>
    </div>
  );
};

export default LiveBrowniePreview;
