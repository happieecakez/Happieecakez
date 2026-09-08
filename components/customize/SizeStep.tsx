"use client";

import React from "react";
import { Check, Scale } from "lucide-react";
import { WeightOption } from "@/types/customization";
import { cn } from "@/lib/utils";

interface SizeStepProps {
  weights: WeightOption[];
  selectedWeightId: string;
  customWeightText?: string;
  onSelectWeight: (weightId: string) => void;
  onChangeCustomWeightText: (text: string) => void;
}

export const SizeStep: React.FC<SizeStepProps> = ({
  weights,
  selectedWeightId,
  customWeightText = "",
  onSelectWeight,
  onChangeCustomWeightText,
}) => {
  const isCustomWeight = selectedWeightId === "weight-custom";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cocoa-700/80 mb-1">
          03 / Portion & Size
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
          How much brownie do you need?
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xl">
          Portion sizes are weighed before baking for consistent decadence. Choose a size or request custom dimensions for larger parties.
        </p>
      </div>

      {/* Weights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {weights.map((weight) => {
          const isSelected = weight.id === selectedWeightId;

          return (
            <button
              key={weight.id}
              type="button"
              onClick={() => onSelectWeight(weight.id)}
              aria-pressed={isSelected}
              className={cn(
                "group relative text-left rounded-2xl p-5 border transition-all duration-200 cursor-pointer flex flex-col justify-between bg-cream-50/90 shadow-soft hover:shadow-elevated focus:outline-none focus:ring-2 focus:ring-cocoa-700",
                isSelected
                  ? "border-cocoa-900 ring-2 ring-cocoa-900 bg-cream-100 shadow-elevated"
                  : "border-cocoa-900/10 hover:border-cocoa-900/30"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-md bg-cocoa-900/10 text-cocoa-900">
                      <Scale className="w-4 h-4" />
                    </span>
                    <h3 className="font-serif text-xl font-medium text-cocoa-950">
                      {weight.label}
                    </h3>
                  </div>
                  {weight.description && (
                    <p className="text-xs text-cocoa-800/80 leading-relaxed">
                      {weight.description}
                    </p>
                  )}
                </div>

                <span
                  className={cn(
                    "w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 mt-1",
                    isSelected
                      ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                      : "border-cocoa-900/20 bg-parchment-light text-transparent"
                  )}
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              </div>

              {/* Price Indicator */}
              <div className="mt-4 pt-3 border-t border-cocoa-900/10 flex items-center justify-between text-xs">
                <span className="text-cocoa-700/70 font-medium">Pricing</span>
                <span className="font-semibold text-cocoa-900 uppercase tracking-wider text-[11px]">
                  Price on enquiry
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Weight Input (when custom weight selected) */}
      {isCustomWeight && (
        <div className="p-5 rounded-2xl bg-cream-50/90 border border-cocoa-900/20 shadow-soft space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <label
            htmlFor="custom-weight-input"
            className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900"
          >
            Specify your custom weight or guest count <span className="text-rose-700">*</span>
          </label>
          <input
            id="custom-weight-input"
            type="text"
            placeholder="e.g., 3.5kg for 30 guests, or specific tray dimensions"
            value={customWeightText}
            onChange={(e) => onChangeCustomWeightText(e.target.value)}
            className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3 text-sm text-cocoa-950 placeholder:text-cocoa-700/50 focus:outline-none focus:ring-2 focus:ring-cocoa-700 focus:border-transparent transition-all"
          />
          <p className="text-[11px] text-cocoa-700/70 italic">
            💡 For custom weights above 2kg or multi-tier setups, we calculate portions based on serving style (finger food vs. plated dessert).
          </p>
        </div>
      )}
    </div>
  );
};
