"use client";

import React from "react";
import Image from "next/image";
import { Sparkles, Wand2, RefreshCw, MessageCircle, Edit3, Info } from "lucide-react";
import { CompositionResult } from "@/lib/customizer/compositionEngine";
import { CompositionCanvas } from "./CompositionCanvas";

export interface CustomizationRecipeSummary {
  styleName: string;
  flavourName: string;
  sizeName: string;
  toppingsList: string[];
  drizzleName?: string;
  decorationsList?: string[];
  messageText?: string;
  isEggless?: boolean;
}

interface LiveBrowniePreviewProps {
  composition: CompositionResult;
  priceFormatted: string;
  isEnquiryOnly: boolean;
  isGeneratingRealistic?: boolean;
  hasGeneratedRealisticOnce?: boolean;
  realisticImageUrl?: string | null;
  recipeSummary?: CustomizationRecipeSummary;
  activeViewMode?: "live" | "realistic";
  previewHistory?: string[];
  onRequestRealisticPreview: () => void;
  onEditCustomization?: () => void;
  onSendWhatsApp: () => void;
  onSwitchViewMode?: (mode: "live" | "realistic") => void;
  onSelectPreviewFromHistory?: (url: string) => void;
  className?: string;
}

export const LiveBrowniePreview: React.FC<LiveBrowniePreviewProps> = ({
  composition,
  priceFormatted,
  isEnquiryOnly,
  isGeneratingRealistic = false,
  hasGeneratedRealisticOnce = false,
  realisticImageUrl = null,
  recipeSummary,
  activeViewMode = "live",
  previewHistory = [],
  onRequestRealisticPreview,
  onEditCustomization,
  onSendWhatsApp,
  onSwitchViewMode,
  onSelectPreviewFromHistory,
  className = "",
}) => {
  const isRealisticMode = activeViewMode === "realistic" && Boolean(realisticImageUrl);

  // LEVEL 2: DEDICATED REALISTIC PRESENTATION VIEW
  if (isRealisticMode && realisticImageUrl) {
    return (
      <div
        className={`flex flex-col bg-cream-50/95 rounded-3xl border border-cocoa-900/15 shadow-boutique overflow-hidden animate-in fade-in zoom-in-98 duration-300 ${className}`}
      >
        {/* Level 2 Realistic Banner Header */}
        <div className="px-6 py-5 bg-gradient-to-b from-cocoa-950 to-cocoa-900 text-cream-50 text-center space-y-1 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-widest border border-amber-300/30">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Realistic Visual Prediction</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-cream-50 pt-1">
            YOUR BROWNIE, BROUGHT TO LIFE
          </h2>
          <p className="text-xs sm:text-sm text-cream-200/90 font-light italic max-w-md mx-auto">
            &ldquo;Here&apos;s how your creation could look in real life.&rdquo;
          </p>

          {/* Quick toggle pill back to live preview */}
          {onSwitchViewMode && (
            <button
              type="button"
              onClick={() => onSwitchViewMode("live")}
              className="absolute top-4 right-4 text-[11px] font-bold text-cream-200 hover:text-amber-200 underline decoration-dotted cursor-pointer transition-colors"
            >
              View Live Layout
            </button>
          )}
        </div>

        {/* Level 2 High-Definition Realistic Photograph */}
        <div className="p-3 sm:p-4 bg-cocoa-950/5 space-y-3">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-2xl border border-cocoa-900/10 bg-[#1b0d07]">
            <Image
              src={realisticImageUrl}
              alt="Realistic customized brownie photograph"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 650px"
              className="object-cover"
              unoptimized={realisticImageUrl.startsWith("http")}
            />
            {/* Dietary Badge */}
            {recipeSummary?.isEggless && (
              <div className="absolute top-4 right-4 z-20">
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-sage-900/90 backdrop-blur-xs text-sage-100 border border-sage-400/30 shadow-soft">
                  🌿 100% Eggless
                </span>
              </div>
            )}
          </div>

          {/* Preview History Comparison Pills (when more than 1 generated preview exists) */}
          {previewHistory.length > 1 && (
            <div className="flex items-center justify-between px-2 py-1.5 bg-cream-100/70 rounded-xl border border-cocoa-900/8 text-[11px]">
              <span className="text-cocoa-700/80 font-medium">Compare Generations:</span>
              <div className="flex items-center gap-1.5">
                {previewHistory.map((histUrl, idx) => (
                  <button
                    key={`${histUrl}-${idx}`}
                    type="button"
                    onClick={() => onSelectPreviewFromHistory?.(histUrl)}
                    className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      realisticImageUrl === histUrl
                        ? "bg-cocoa-900 text-cream-50 shadow-xs"
                        : "bg-cream-50 text-cocoa-800 hover:bg-cream-200 border border-cocoa-900/10"
                    }`}
                  >
                    Version {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Level 2 "Your Creation" Detailed Recipe Breakdown Card */}
        <div className="px-6 py-5 bg-cream-100/70 border-y border-cocoa-900/10 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-xs font-bold uppercase tracking-widest text-cocoa-950">
              Your Creation Specification
            </h4>
            <span className="text-[10px] font-semibold text-cocoa-600">
              Handcrafted in Small Batches
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="bg-cream-50 p-2.5 rounded-xl border border-cocoa-900/8">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa-600/80 block">
                Base & Style
              </span>
              <span className="font-semibold text-cocoa-950 truncate block mt-0.5">
                {recipeSummary?.styleName || composition.shapeDescription}
              </span>
            </div>

            <div className="bg-cream-50 p-2.5 rounded-xl border border-cocoa-900/8">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa-600/80 block">
                Flavour
              </span>
              <span className="font-semibold text-cocoa-950 truncate block mt-0.5">
                {recipeSummary?.flavourName || "Couverture Fudge"}
              </span>
            </div>

            <div className="bg-cream-50 p-2.5 rounded-xl border border-cocoa-900/8">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa-600/80 block">
                Size / Weight
              </span>
              <span className="font-semibold text-cocoa-950 truncate block mt-0.5">
                {recipeSummary?.sizeName || "500g"}
              </span>
            </div>

            <div className="bg-cream-50 p-2.5 rounded-xl border border-cocoa-900/8">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa-600/80 block">
                Drizzle Finish
              </span>
              <span className="font-semibold text-cocoa-950 truncate block mt-0.5">
                {recipeSummary?.drizzleName || "Pure Chocolate Crust"}
              </span>
            </div>

            <div className="bg-cream-50 p-2.5 rounded-xl border border-cocoa-900/8 col-span-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa-600/80 block">
                Selected Toppings
              </span>
              <span className="font-semibold text-cocoa-950 truncate block mt-0.5">
                {recipeSummary?.toppingsList && recipeSummary.toppingsList.length > 0
                  ? recipeSummary.toppingsList.join(", ")
                  : "Pure chocolate presentation"}
              </span>
            </div>

            {recipeSummary?.decorationsList && recipeSummary.decorationsList.length > 0 && (
              <div className="bg-cream-50 p-2.5 rounded-xl border border-cocoa-900/8 col-span-2 sm:col-span-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa-600/80 block">
                  Decorations & Accents
                </span>
                <span className="font-semibold text-cocoa-950 truncate block mt-0.5">
                  {recipeSummary.decorationsList.join(", ")}
                </span>
              </div>
            )}
          </div>

          {recipeSummary?.messageText && (
            <div className="bg-amber-500/10 border border-amber-400/30 p-2.5 rounded-xl text-xs flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-950">
                Plaque Message:
              </span>
              <span className="font-serif italic font-semibold text-cocoa-950">
                &ldquo;{recipeSummary.messageText}&rdquo;
              </span>
            </div>
          )}
        </div>

        {/* Level 2 Mandatory Realistic Disclaimer */}
        <div className="px-6 py-3 bg-cream-200/40 flex items-start gap-2 text-cocoa-700/80">
          <Info className="w-3.5 h-3.5 text-cocoa-600 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Disclaimer:</strong> Preview is an AI-assisted visual representation. Final appearance may vary slightly based on preparation and artisanal handcrafting.
          </p>
        </div>

        {/* Level 2 Pricing & Action Buttons */}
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
              <span className="px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-cream-100 text-cocoa-800 border border-cocoa-900/10">
                Live Bakery Quote
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={onRequestRealisticPreview}
              disabled={isGeneratingRealistic}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl text-xs font-bold bg-cream-200/70 text-cocoa-900 hover:bg-cream-200 border border-cocoa-900/15 cursor-pointer transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingRealistic ? "animate-spin" : ""}`} />
              <span>Regenerate</span>
            </button>

            <button
              type="button"
              onClick={onEditCustomization || (() => onSwitchViewMode?.("live"))}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl text-xs font-bold bg-cream-200/70 text-cocoa-900 hover:bg-cream-200 border border-cocoa-900/15 cursor-pointer transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Customization</span>
            </button>

            <button
              type="button"
              onClick={onSendWhatsApp}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-white bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.99] transition-all shadow-soft cursor-pointer shrink-0 sm:col-span-1"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LEVEL 1: INTERACTIVE LIVE PREVIEW (DEFAULT & INSTANT)
  return (
    <div className={`flex flex-col bg-cream-50/90 rounded-3xl border border-cocoa-900/12 shadow-boutique overflow-hidden ${className}`}>
      {/* 1. Level 1 Header Bar */}
      <div className="px-5 py-3.5 bg-cream-100/80 border-b border-cocoa-900/8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h3 className="font-serif text-sm font-semibold text-cocoa-950 tracking-tight">
            LIVE PREVIEW
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-cream-50 border border-cocoa-900/10 text-cocoa-800">
            Updates Instantly
          </span>
          {realisticImageUrl && onSwitchViewMode && (
            <button
              type="button"
              onClick={() => onSwitchViewMode("realistic")}
              className="text-[10px] font-bold text-amber-800 hover:text-cocoa-950 underline decoration-dotted cursor-pointer"
            >
              View Realistic Photo
            </button>
          )}
        </div>
      </div>

      {/* 2. Large Interactive Visual Canvas */}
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
                <span>Regenerate Realistic Preview</span>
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
