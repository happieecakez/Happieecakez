"use client";

import React from "react";
import Image from "next/image";
import { Check, Sparkles } from "lucide-react";
import { CustomizationFlavour } from "@/types/customization";
import { cn } from "@/lib/utils";

interface FlavourStepProps {
  flavours: CustomizationFlavour[];
  selectedFlavourId: string;
  customFlavourText?: string;
  onSelectFlavour: (flavourId: string) => void;
  onChangeCustomFlavourText: (text: string) => void;
}

export const FlavourStep: React.FC<FlavourStepProps> = ({
  flavours,
  selectedFlavourId,
  customFlavourText = "",
  onSelectFlavour,
  onChangeCustomFlavourText,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cocoa-700/80 mb-1">
          02 / Signature Brownie Flavour
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
          Pick your flavour foundation.
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xl">
          Crafted with pure Belgian couverture chocolate and fresh cream butter. Choose from our signature flavour profiles or propose your own custom recipe.
        </p>
      </div>

      {/* Visual Flavours Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {flavours.map((flavour) => {
          const isSelected = flavour.id === selectedFlavourId;

          if (flavour.isCustom) {
            return (
              <div
                key={flavour.id}
                className={cn(
                  "col-span-2 sm:col-span-3 rounded-2xl border-2 p-5 transition-all duration-200 bg-cream-50/95 shadow-soft",
                  isSelected
                    ? "border-cocoa-900 ring-2 ring-cocoa-900/15"
                    : "border-cocoa-900/15 hover:border-cocoa-900/30"
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectFlavour(flavour.id)}
                  aria-pressed={isSelected}
                  className="w-full text-left flex items-start justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-md bg-cocoa-900/10 text-cocoa-900">
                        <Sparkles className="w-4 h-4" />
                      </span>
                      <h3 className="font-serif text-lg font-medium text-cocoa-950">
                        {flavour.name}
                      </h3>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blush-100 text-cocoa-900">
                        Bespoke Request
                      </span>
                    </div>
                    <p className="text-xs text-cocoa-800/80 max-w-xl leading-relaxed">
                      {flavour.description}
                    </p>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    <span
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center border transition-all",
                        isSelected
                          ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                          : "border-cocoa-900/20 bg-parchment-light text-transparent"
                      )}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  </div>
                </button>

                {/* Custom Flavour Input Field */}
                {isSelected && (
                  <div className="mt-4 pt-4 border-t border-cocoa-900/10 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                    <label
                      htmlFor="custom-flavour-input"
                      className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900"
                    >
                      Describe your dream brownie flavour <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="custom-flavour-input"
                      type="text"
                      placeholder="e.g. Dark Chocolate Mint Crunch, Rose Cardamom Fudge..."
                      value={customFlavourText}
                      onChange={(e) => onChangeCustomFlavourText(e.target.value)}
                      className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3 text-xs sm:text-sm text-cocoa-950 placeholder:text-cocoa-700/50 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                    />
                    <p className="text-[11px] text-cocoa-700/70 italic">
                      💡 Custom flavour requests are reviewed with our master bakers for moisture, texture, and baking stability.
                    </p>
                  </div>
                )}
              </div>
            );
          }

          return (
            <div
              key={flavour.id}
              onClick={() => onSelectFlavour(flavour.id)}
              className={cn(
                "group relative rounded-2xl overflow-hidden border-2 transition-all duration-300 cursor-pointer flex flex-col justify-between bg-cream-50 shadow-2xs hover:shadow-soft text-left",
                isSelected
                  ? "border-cocoa-900 ring-2 ring-cocoa-900/15"
                  : "border-cocoa-900/10 hover:border-cocoa-900/30"
              )}
            >
              {/* Flavour Food Image (Image-first card) */}
              <div className="relative aspect-4/3 w-full bg-parchment-medium/50 overflow-hidden">
                {flavour.image ? (
                  <Image
                    src={flavour.image}
                    alt={flavour.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 280px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-cocoa-700/50">
                    Artisanal Flavour
                  </div>
                )}

                {/* Selected Checkmark Badge */}
                <div
                  className={cn(
                    "absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center transition-all z-10",
                    isSelected
                      ? "bg-cocoa-900 text-cream-50 shadow-soft"
                      : "bg-cream-50/80 backdrop-blur-xs text-transparent border border-cocoa-900/20"
                  )}
                >
                  <Check className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Flavour Content */}
              <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-serif text-xs sm:text-sm font-semibold text-cocoa-950 group-hover:text-cocoa-800 transition-colors line-clamp-1">
                    {flavour.name}
                  </h4>
                  <p className="text-[11px] text-cocoa-700/80 line-clamp-2 mt-0.5 leading-snug">
                    {flavour.description}
                  </p>
                </div>

                {/* Tasting Notes */}
                {flavour.tastingNotes && flavour.tastingNotes.length > 0 && (
                  <div className="pt-2 border-t border-cocoa-900/5 flex flex-wrap gap-1">
                    {flavour.tastingNotes.slice(0, 2).map((note) => (
                      <span
                        key={note}
                        className="text-[9px] px-1.5 py-0.5 rounded-md bg-parchment-medium text-cocoa-800 font-medium"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
