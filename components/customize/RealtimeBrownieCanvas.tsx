"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  WeightOption,
  OccasionOption,
  AddOnOption,
} from "@/types/customization";
import {
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { matchPhotorealisticBrownieAsset } from "@/lib/customizer/promptBuilder";

interface RealtimeBrownieCanvasProps {
  style?: BrownieStyle;
  flavour?: CustomizationFlavour;
  customFlavourText?: string;
  selectedToppings?: CustomizationTopping[];
  selectedAddOns?: AddOnOption[];
  weight?: WeightOption;
  customWeightText?: string;
  isEggless: boolean;
  personalisationText?: string;
  occasion?: OccasionOption;
  quantity?: number;
  onSendWhatsAppEnquiry?: () => void;
  className?: string;
}

export const RealtimeBrownieCanvas: React.FC<RealtimeBrownieCanvasProps> = ({
  style,
  flavour,
  customFlavourText,
  selectedToppings = [],
  selectedAddOns = [],
  weight,
  customWeightText,
  isEggless,
  personalisationText,
  occasion,
  onSendWhatsAppEnquiry,
  className = "",
}) => {
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);

  const displayFlavour = flavour?.isCustom
    ? customFlavourText || "Bespoke Custom Flavour"
    : flavour?.name || "Classic Fudge";

  const displayWeight =
    weight?.id === "weight-custom"
      ? customWeightText || "Custom Weight"
      : weight?.label || "500g";

  // Build authentic photorealistic preview image
  const resolvedFoodImage = matchPhotorealisticBrownieAsset({
    styleId: style?.id || "classic-brownie",
    styleName: style?.name,
    shape: style?.name,
    flavourId: flavour?.id || "classic-fudge",
    flavourName: displayFlavour,
    weightId: weight?.id,
    size: displayWeight,
    personalisationText,
    selectedToppings: selectedToppings.map((t) => t.id),
    selectedExtras: selectedAddOns.map((a) => a.id),
  });

  // Human-readable ingredients line
  const activeIngredients = [
    displayFlavour,
    ...selectedToppings.map((t) => t.name),
    ...selectedAddOns.map((a) => a.name),
  ];

  // Accessible descriptive alt text (Requirement 46)
  const accessibleAltText = `Freshly baked ${style?.name || "brownie"} featuring ${activeIngredients.join(", ")}${
    personalisationText ? ` with '${personalisationText}'` : ""
  }`;

  return (
    <div
      className={`rounded-3xl overflow-hidden border border-cocoa-900/12 bg-cream-50 shadow-boutique flex flex-col ${className}`}
    >
      {/* 1. Header (Requirement 32): Clean, Uncluttered, Food-First */}
      <div className="px-5 py-3.5 bg-cream-100/80 border-b border-cocoa-900/8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sage-600 animate-pulse" />
          <h3 className="font-serif text-sm font-semibold text-cocoa-950 tracking-tight">
            Your Brownie Preview
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-cream-50 border border-cocoa-900/10 text-cocoa-800">
            Preview
          </span>
          {isEggless && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sage-100 text-sage-800 border border-sage-900/10">
              🌿 Eggless
            </span>
          )}
        </div>
      </div>

      {/* 2. Main Hero: Real Food Photography (Requirement 2, 3, 4, 5, 21, 22) */}
      <div className="relative aspect-square w-full bg-[#1b0d07] overflow-hidden select-none">
        <Image
          key={resolvedFoodImage}
          src={resolvedFoodImage}
          alt={accessibleAltText}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 600px"
          className={`object-cover transition-all duration-500 ${
            imageLoaded ? "opacity-100 scale-100" : "opacity-90 scale-[1.02]"
          }`}
          onLoad={() => setImageLoaded(true)}
        />

        {/* Subtle Ambient Vignette (Keeps focus strictly on the brownie) */}
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/40 via-transparent to-cocoa-950/10 pointer-events-none" />

        {/* Occasion Badge (if active) */}
        {occasion && (
          <div className="absolute top-4 left-4 z-10">
            <div
              className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-cream-50 shadow-soft backdrop-blur-xs flex items-center gap-1 border border-cream-100/20"
              style={{ backgroundColor: occasion.themeColor || "#4a2810" }}
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>{occasion.name} Edition</span>
            </div>
          </div>
        )}
      </div>

      {/* 5. Selected Ingredients Strip (Requirement 32): Real Food Attributes */}
      <div className="p-4 bg-cream-100/50 border-t border-cocoa-900/8 space-y-3">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-cocoa-700/80 block mb-1">
            Artisanal Recipe
          </span>
          <p className="text-xs font-medium text-cocoa-950 leading-relaxed">
            {activeIngredients.join(" • ")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-cocoa-900/6 text-[11px] text-cocoa-800">
          <span className="font-semibold text-cocoa-950">{style?.name || "Square"}</span>
          <span>•</span>
          <span>{displayWeight}</span>
          {personalisationText && (
            <>
              <span>•</span>
              <span className="italic text-cocoa-900">&ldquo;{personalisationText}&rdquo;</span>
            </>
          )}
        </div>
      </div>

      {/* 6. Primary WhatsApp CTA */}
      {onSendWhatsAppEnquiry && (
        <div className="p-4 bg-cream-50 border-t border-cocoa-900/8 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onSendWhatsAppEnquiry}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-white bg-[#25D366] hover:bg-[#20bd5a] transition-all shadow-soft cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Enquire on WhatsApp</span>
          </button>
        </div>
      )}

      {/* Realistic artisanal disclaimer */}
      <div className="px-4 pb-3 text-center">
        <p className="text-[10px] text-cocoa-700/60 italic">
          * Freshly baked to order in our boutique kitchen using pure Belgian couverture chocolate.
        </p>
      </div>
    </div>
  );
};

export default RealtimeBrownieCanvas;

