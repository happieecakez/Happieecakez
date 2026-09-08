"use client";

import React from "react";
import Image from "next/image";
import { Sparkles, Leaf } from "lucide-react";
import { BrownieStyle, CustomizationFlavour, WeightOption, AddOnOption } from "@/types/customization";
import { RibbonBow } from "@/components/ui/BrandFlourishes";

interface BrownieVisualPreviewProps {
  style?: BrownieStyle;
  flavour?: CustomizationFlavour;
  customFlavourText?: string;
  weight?: WeightOption;
  customWeightText?: string;
  isEggless: boolean;
  personalisationText?: string;
  quantity?: number;
  extras: AddOnOption[];
}

export const BrownieVisualPreview: React.FC<BrownieVisualPreviewProps> = ({
  style,
  flavour,
  customFlavourText,
  weight,
  customWeightText,
  isEggless,
  personalisationText,
  quantity,
  extras,
}) => {
  const displayFlavour = flavour?.isCustom
    ? customFlavourText || "Bespoke Custom Flavour"
    : flavour?.name || "Classic Fudge";

  const displayWeight = weight?.id === "weight-custom"
    ? customWeightText || "Custom Weight"
    : weight?.label || "500g";

  return (
    <div className="rounded-2xl overflow-hidden border border-cocoa-900/15 bg-cream-50/90 shadow-soft">
      {/* Header Banner */}
      <div className="px-5 py-3.5 bg-cream-100/80 border-b border-cocoa-900/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cocoa-700" />
          <span className="font-serif text-sm font-semibold text-cocoa-950">
            Artisanal Atelier Preview
          </span>
        </div>
        <RibbonBow className="w-6 h-3 text-cocoa-900/60" />
      </div>

      {/* Visual Photography Card with Dynamic Overlay */}
      <div className="relative aspect-16/10 bg-parchment-medium/50 overflow-hidden">
        {style?.image ? (
          <Image
            src={style.image}
            alt={style.name}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-cocoa-700/40 text-xs">
            Happiee-Cakez Brownie Atelier
          </div>
        )}

        {/* Ambient Dark Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/80 via-cocoa-950/20 to-transparent" />

        {/* Custom Letter / Number Overlay Badge */}
        {personalisationText && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="px-6 py-3 rounded-2xl bg-cocoa-950/80 backdrop-blur-md border border-cream-100/30 text-center shadow-elevated animate-in zoom-in-95 duration-200">
              <span className="block text-[10px] uppercase font-bold tracking-widest text-cream-100/70 mb-0.5">
                {style?.supportsNumbers ? "Milestone Number" : "Custom Lettering"}
              </span>
              <span className="font-serif text-3xl sm:text-4xl text-cream-50 font-bold tracking-wider">
                &ldquo;{personalisationText}&rdquo;
              </span>
            </div>
          </div>
        )}

        {/* Overlaid Badges */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-cream-50/95 text-cocoa-950 shadow-xs backdrop-blur-xs">
            {style?.name || "Handcrafted"}
          </span>

          <span className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-cocoa-900/90 text-cream-50 shadow-xs backdrop-blur-xs">
            {displayFlavour}
          </span>

          {isEggless && (
            <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-sage-700/90 text-cream-50 shadow-xs backdrop-blur-xs flex items-center gap-1">
              <Leaf className="w-2.5 h-2.5" />
              <span>Eggless</span>
            </span>
          )}
        </div>
      </div>

      {/* Details Snapshot */}
      <div className="p-4 space-y-2 text-xs border-t border-cocoa-900/10">
        <div className="flex justify-between items-center py-1 border-b border-cocoa-900/5">
          <span className="text-cocoa-700 font-medium">Selected Portion:</span>
          <span className="font-semibold text-cocoa-950">
            {style?.supportsQuantity && quantity ? `${quantity} Packs (${displayWeight})` : displayWeight}
          </span>
        </div>

        {extras.length > 0 && (
          <div className="flex justify-between items-center py-1 border-b border-cocoa-900/5">
            <span className="text-cocoa-700 font-medium">Add-ons:</span>
            <span className="font-semibold text-cocoa-950 truncate max-w-[200px] text-right">
              {extras.map((e) => e.name).join(", ")}
            </span>
          </div>
        )}

        {/* Realistic subtle disclaimer required by prompt */}
        <p className="pt-2 text-[10px] text-cocoa-700/70 italic leading-relaxed text-center">
          * Preview for reference. Final design and handcrafted piping will be confirmed with Happiee-Cakez.
        </p>
      </div>
    </div>
  );
};
