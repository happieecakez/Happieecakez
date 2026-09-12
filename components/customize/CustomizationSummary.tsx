"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, ShoppingBag } from "lucide-react";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  WeightOption,
  AddOnOption,
  OccasionOption,
} from "@/types/customization";
import { RealtimeBrownieCanvas } from "./RealtimeBrownieCanvas";
import { cn } from "@/lib/utils";

interface CustomizationSummaryProps {
  style?: BrownieStyle;
  flavour?: CustomizationFlavour;
  customFlavourText?: string;
  selectedToppings?: CustomizationTopping[];
  weight?: WeightOption;
  customWeightText?: string;
  isEggless: boolean;
  personalisationText?: string;
  quantity?: number;
  selectedAddOns: AddOnOption[];
  occasion?: string;
  occasionOption?: OccasionOption;
  preferredDate?: string;
  specialInstructions?: string;
  previewImageUrl?: string;
  previewStatus?: "idle" | "composing" | "generating" | "success" | "fallback";
  onRequestEnhancedPreview?: () => void;
  onSendWhatsAppEnquiry?: () => void;
  className?: string;
  showVisualPreview?: boolean;
}

export const CustomizationSummary: React.FC<CustomizationSummaryProps> = ({
  style,
  flavour,
  customFlavourText,
  selectedToppings = [],
  weight,
  customWeightText,
  isEggless,
  personalisationText,
  quantity,
  selectedAddOns,
  occasion,
  occasionOption,
  preferredDate,
  specialInstructions,
  previewImageUrl,
  previewStatus = "idle",
  onRequestEnhancedPreview,
  onSendWhatsAppEnquiry,
  className,
  showVisualPreview = true,
}) => {
  const [isMobileExpanded, setIsMobileExpanded] = useState<boolean>(false);

  const displayFlavour = flavour?.isCustom
    ? customFlavourText || "Bespoke Custom Flavour"
    : flavour?.name || "Not selected";

  const displayWeight =
    weight?.id === "weight-custom"
      ? customWeightText || "Custom Weight"
      : weight?.label || "500g";

  return (
    <aside
      aria-label="Custom Brownie Configuration Summary"
      className={cn("space-y-4", className)}
    >
      {/* Realtime Layered Visual Canvas Preview */}
      {showVisualPreview && (
        <RealtimeBrownieCanvas
          style={style}
          flavour={flavour}
          customFlavourText={customFlavourText}
          selectedToppings={selectedToppings}
          selectedAddOns={selectedAddOns}
          weight={weight}
          customWeightText={customWeightText}
          isEggless={isEggless}
          personalisationText={personalisationText}
          occasion={occasionOption}
          quantity={quantity}
          previewImageUrl={previewImageUrl}
          previewStatus={previewStatus}
          onRequestEnhancedPreview={onRequestEnhancedPreview}
          onSendWhatsAppEnquiry={onSendWhatsAppEnquiry}
        />
      )}

      {/* Summary Box */}
      <div className="bg-cream-50/95 rounded-2xl p-5 border border-cocoa-900/15 shadow-soft space-y-4">
        {/* Title Bar (with mobile expander) */}
        <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-cocoa-900/10 text-cocoa-900">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <h3 className="font-serif text-base font-semibold text-cocoa-950 uppercase tracking-wider">
              Your Brownie
            </h3>
          </div>

          {/* Mobile Collapsible Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileExpanded(!isMobileExpanded)}
            className="md:hidden flex items-center gap-1 text-xs text-cocoa-700 font-medium py-1 px-2 rounded-lg bg-parchment-light border border-cocoa-900/10"
          >
            <span>{isMobileExpanded ? "Hide Details" : "View Details"}</span>
            {isMobileExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Breakdown Items */}
        <div
          className={cn(
            "space-y-2.5 text-xs text-cocoa-900 transition-all",
            !isMobileExpanded ? "hidden md:block" : "block"
          )}
        >
          {/* Style */}
          <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80 font-medium">Style</span>
            <span className="font-semibold text-cocoa-950 text-right">
              {style?.name || "Classic Brownie"}
            </span>
          </div>

          {/* Letter / Number if applicable */}
          {personalisationText && (
            <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium">
                {style?.supportsNumbers ? "Milestone Number" : "Custom Text"}
              </span>
              <span className="font-serif font-bold text-cocoa-950 text-right text-sm">
                &ldquo;{personalisationText}&rdquo;
              </span>
            </div>
          )}

          {/* Flavour */}
          <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80 font-medium">Flavour</span>
            <span className="font-semibold text-cocoa-950 text-right max-w-[180px] truncate">
              {displayFlavour}
            </span>
          </div>

          {/* Toppings */}
          {selectedToppings.length > 0 && (
            <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium">Toppings</span>
              <span className="font-semibold text-cocoa-950 text-right max-w-[180px]">
                {selectedToppings.map((t) => t.name).join(", ")}
              </span>
            </div>
          )}

          {/* Weight */}
          <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80 font-medium">Portion / Weight</span>
            <span className="font-semibold text-cocoa-950 text-right">
              {displayWeight}
            </span>
          </div>

          {/* Eggless */}
          <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80 font-medium">Dietary Recipe</span>
            <span
              className={cn(
                "font-semibold text-right",
                isEggless ? "text-sage-800" : "text-cocoa-950"
              )}
            >
              {isEggless ? "🌿 100% Eggless" : "Standard Couverture"}
            </span>
          </div>

          {/* Quantity if applicable */}
          {style?.supportsQuantity && quantity && quantity > 1 && (
            <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium">Quantity</span>
              <span className="font-semibold text-cocoa-950 text-right">
                {quantity} Packs
              </span>
            </div>
          )}

          {/* Extras */}
          {selectedAddOns.length > 0 && (
            <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium">Add-ons</span>
              <span className="font-medium text-cocoa-950 text-right max-w-[180px]">
                {selectedAddOns.map((a) => a.name).join(", ")}
              </span>
            </div>
          )}

          {/* Occasion */}
          {occasion && (
            <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium">Occasion</span>
              <span className="font-semibold text-cocoa-950 text-right">
                {occasion}
              </span>
            </div>
          )}

          {/* Preferred Date */}
          {preferredDate && (
            <div className="flex justify-between items-start py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium">Target Date</span>
              <span className="font-semibold text-cocoa-950 text-right font-mono text-[11px]">
                {preferredDate}
              </span>
            </div>
          )}

          {/* Special Instructions */}
          {specialInstructions && (
            <div className="py-1 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80 font-medium block mb-0.5">Notes:</span>
              <p className="text-[11px] text-cocoa-800 italic bg-parchment-light p-2 rounded border border-cocoa-900/10 leading-relaxed">
                &ldquo;{specialInstructions}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Pricing Footnote */}
        <div className="pt-3 border-t border-cocoa-900/10 flex items-center justify-between">
          <span className="text-xs text-cocoa-700 font-semibold uppercase tracking-wider">
            Pricing
          </span>
          <span className="font-serif text-sm font-bold text-cocoa-950 bg-cream-100 px-2.5 py-1 rounded-full border border-cocoa-900/10">
            Price on enquiry
          </span>
        </div>
      </div>
    </aside>
  );
};

export default CustomizationSummary;
