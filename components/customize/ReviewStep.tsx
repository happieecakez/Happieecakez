"use client";

import React from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  WeightOption,
  AddOnOption,
  OccasionOption,
  CustomBrownieEnquiry,
} from "@/types/customization";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { RealtimeBrownieCanvas } from "./RealtimeBrownieCanvas";

interface ReviewStepProps {
  style: BrownieStyle;
  flavour: CustomizationFlavour;
  customFlavourText?: string;
  selectedToppings?: CustomizationTopping[];
  weight: WeightOption;
  customWeightText?: string;
  isEggless: boolean;
  personalisationText: string;
  quantity: number;
  selectedAddOns: AddOnOption[];
  occasion?: string;
  occasionOption?: OccasionOption;
  preferredDate?: string;
  specialInstructions?: string;
  previewImageUrl?: string;
  previewStatus?: "idle" | "composing" | "generating" | "success" | "fallback";
  onRequestEnhancedPreview?: () => void;
  onSendEnquiry: () => void;
}

export const ReviewStep: React.FC<ReviewStepProps> = ({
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
  onSendEnquiry,
}) => {
  const displayFlavour = flavour.isCustom
    ? customFlavourText || "Bespoke Custom Flavour"
    : flavour.name;

  const displayWeight =
    weight.id === "weight-custom"
      ? customWeightText || "Custom Weight"
      : weight.label;

  const toppingNames = selectedToppings.map((t) => t.name);

  const resolvedShape =
    style.id === "letter-brownie"
      ? `Letter '${personalisationText || "H"}'`
      : style.id === "number-brownie"
      ? `Number '${personalisationText || "5"}'`
      : style.id === "brownie-box"
      ? "Gift Box (Assorted)"
      : style.id === "slab-brownie"
      ? "Celebration Slab"
      : style.id === "individual-brownies"
      ? "Individual Brownies"
      : "Square Brownie";

  const resolvedDecorations =
    selectedAddOns.length > 0
      ? selectedAddOns.map((a) => a.name)
      : undefined;

  // Build the structured enquiry object conforming to CustomBrownieEnquiry
  const customBrownieEnquiry: CustomBrownieEnquiry = {
    style: style.name,
    shape: resolvedShape,
    flavour: displayFlavour,
    customFlavour: flavour.isCustom ? customFlavourText : undefined,
    toppings: toppingNames.length > 0 ? toppingNames : undefined,
    decorations: resolvedDecorations,
    weight:
      style.supportsQuantity && quantity
        ? `${quantity} Packs (${displayWeight})`
        : displayWeight,
    size: displayWeight,
    eggless: isEggless,
    text: personalisationText || undefined,
    quantity: style.supportsQuantity ? quantity : undefined,
    extras: resolvedDecorations,
    theme: occasion || occasionOption?.name || undefined,
    occasion: occasion || occasionOption?.name || undefined,
    preferredDate: preferredDate || undefined,
    specialInstructions: specialInstructions || undefined,
    previewImage: previewImageUrl || undefined,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cocoa-700/80 mb-1">
          07 / Review & Send Enquiry
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
          Review your creation.
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xl">
          Everything looks delicious! Review your configured brownie design below and send your pre-order enquiry directly to our kitchen on WhatsApp.
        </p>
      </div>

      {/* Real-time Interactive Brownie Canvas */}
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
        onSendWhatsAppEnquiry={onSendEnquiry}
      />

      {/* Detailed Overview Table */}
      <div className="bg-cream-50/95 rounded-2xl p-6 border border-cocoa-900/15 shadow-soft space-y-4">
        <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-3">
          <Sparkles className="w-4 h-4 text-cocoa-700" />
          <h3 className="font-serif text-base font-semibold text-cocoa-950">
            Summary of Selections
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-xs text-cocoa-900">
          <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80">Style:</span>
            <span className="font-semibold text-cocoa-950">{style.name}</span>
          </div>

          <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80">Flavour:</span>
            <span className="font-semibold text-cocoa-950">{displayFlavour}</span>
          </div>

          {flavour.isCustom && customFlavourText && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5 sm:col-span-2">
              <span className="text-cocoa-700/80">Custom Flavour Idea:</span>
              <span className="font-semibold text-cocoa-950">{customFlavourText}</span>
            </div>
          )}

          {toppingNames.length > 0 && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5 sm:col-span-2">
              <span className="text-cocoa-700/80">Gourmet Toppings:</span>
              <span className="font-semibold text-cocoa-950 text-right">
                {toppingNames.join(", ")}
              </span>
            </div>
          )}

          <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80">Portion / Weight:</span>
            <span className="font-semibold text-cocoa-950">{displayWeight}</span>
          </div>

          <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
            <span className="text-cocoa-700/80">Recipe:</span>
            <span
              className={`font-semibold ${
                isEggless ? "text-sage-800" : "text-cocoa-950"
              }`}
            >
              {isEggless ? "🌿 100% Eggless" : "Standard Couverture"}
            </span>
          </div>

          {personalisationText && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5 sm:col-span-2">
              <span className="text-cocoa-700/80">
                {style.supportsNumbers
                  ? "Milestone Number:"
                  : "Custom Letters / Words:"}
              </span>
              <span className="font-serif font-bold text-cocoa-950 text-sm">
                &ldquo;{personalisationText}&rdquo;
              </span>
            </div>
          )}

          {style.supportsQuantity && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80">Quantity:</span>
              <span className="font-semibold text-cocoa-950">{quantity} Packs</span>
            </div>
          )}

          {selectedAddOns.length > 0 && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5 sm:col-span-2">
              <span className="text-cocoa-700/80">Extras & Add-ons:</span>
              <span className="font-semibold text-cocoa-950 text-right">
                {selectedAddOns.map((a) => a.name).join(", ")}
              </span>
            </div>
          )}

          {occasion && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80">Occasion:</span>
              <span className="font-semibold text-cocoa-950">{occasion}</span>
            </div>
          )}

          {preferredDate && (
            <div className="flex justify-between py-1.5 border-b border-cocoa-900/5">
              <span className="text-cocoa-700/80">Target Date:</span>
              <span className="font-semibold text-cocoa-950 font-mono text-[11px]">
                {preferredDate}
              </span>
            </div>
          )}

          {specialInstructions && (
            <div className="py-1.5 border-b border-cocoa-900/5 sm:col-span-2">
              <span className="text-cocoa-700/80 block mb-1">
                Special Instructions:
              </span>
              <p className="italic text-[11px] text-cocoa-900 bg-parchment-light p-2.5 rounded-lg border border-cocoa-900/10">
                &ldquo;{specialInstructions}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Pricing Notice */}
        <div className="pt-3 border-t border-cocoa-900/10 flex items-center justify-between">
          <span className="text-xs font-semibold text-cocoa-700 uppercase tracking-wider">
            Price Estimate
          </span>
          <span className="font-serif text-base font-bold text-cocoa-950">
            Price on enquiry
          </span>
        </div>
      </div>

      {/* Honest Bakery Reassurance */}
      <div className="p-4 rounded-xl bg-parchment-medium/30 border border-cocoa-900/10 text-xs text-cocoa-800/80 space-y-1.5">
        <div className="flex items-center gap-2 text-cocoa-950 font-medium">
          <ShieldCheck className="w-4 h-4 text-cocoa-700 shrink-0" />
          <span>No checkout or online payment needed</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          Clicking the button below opens WhatsApp directly with this complete configuration prefilled. We will review your requirements and confirm accurate pricing, availability, and baking timelines manually.
        </p>
      </div>

      {/* Primary Conversion WhatsApp CTA */}
      <div className="pt-2">
        <WhatsAppButton
          customBrownieEnquiry={customBrownieEnquiry}
          size="lg"
          onClick={() => {
            onSendEnquiry();
          }}
          className="w-full justify-center text-sm sm:text-base py-4 shadow-elevated"
        >
          Send Enquiry on WhatsApp &rarr;
        </WhatsAppButton>
        <p className="text-center text-[11px] text-cocoa-700/70 mt-2">
          Opens WhatsApp to chat directly with Happiee-Cakez at +91 91500 45343.
        </p>
      </div>
    </div>
  );
};

export default ReviewStep;

