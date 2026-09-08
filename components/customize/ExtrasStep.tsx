"use client";

import React from "react";
import { Check, Plus, Calendar, MessageSquare, Gift } from "lucide-react";
import { AddOnOption, OccasionOption } from "@/types/customization";
import { cn } from "@/lib/utils";

interface ExtrasStepProps {
  addOns: AddOnOption[];
  occasions: OccasionOption[];
  selectedExtras: string[];
  selectedOccasion?: string;
  preferredDate?: string;
  specialInstructions?: string;
  onToggleExtra: (extraId: string) => void;
  onSelectOccasion: (occasionName: string) => void;
  onChangePreferredDate: (date: string) => void;
  onChangeSpecialInstructions: (instructions: string) => void;
}

export const ExtrasStep: React.FC<ExtrasStepProps> = ({
  addOns,
  occasions,
  selectedExtras,
  selectedOccasion,
  preferredDate = "",
  specialInstructions = "",
  onToggleExtra,
  onSelectOccasion,
  onChangePreferredDate,
  onChangeSpecialInstructions,
}) => {
  // Tomorrow's date string as minimum for the date input
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateStr = tomorrow.toISOString().split("T")[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cocoa-700/80 mb-1">
          05 / Extras & Details
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
          Add a little something extra.
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xl">
          Elevate your brownie with artisanal toppings, let us know about the occasion, and share your preferred date.
        </p>
      </div>

      {/* 1. Add-ons / Extras Selection */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
          Toppings & Add-ons (Select any that you like)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {addOns.map((addon) => {
            const isSelected = selectedExtras.includes(addon.id);

            return (
              <button
                key={addon.id}
                type="button"
                onClick={() => onToggleExtra(addon.id)}
                aria-pressed={isSelected}
                className={cn(
                  "p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between bg-cream-50/90 shadow-soft focus:outline-none focus:ring-2 focus:ring-cocoa-700",
                  isSelected
                    ? "border-cocoa-900 ring-2 ring-cocoa-900 bg-cream-100 shadow-soft"
                    : "border-cocoa-900/10 hover:border-cocoa-900/25"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-serif text-base font-medium text-cocoa-950">
                      {addon.name}
                    </h3>
                    <p className="text-xs text-cocoa-800/80 leading-snug">
                      {addon.description}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 mt-0.5",
                      isSelected
                        ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                        : "border-cocoa-900/25 bg-parchment-light text-cocoa-900/30"
                    )}
                  >
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <Plus className="w-3 h-3" />
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Occasion Selection */}
      <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-3">
        <div className="flex items-center gap-2 text-cocoa-900">
          <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
            <Gift className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-serif text-base font-medium text-cocoa-950">
              What is the occasion? (Optional)
            </h3>
            <p className="text-xs text-cocoa-800/80">
              Helps us craft suitable packaging flourishes, ribbons, and presentation notes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {occasions.map((occ) => {
            const isSelected = selectedOccasion === occ.name;

            return (
              <button
                key={occ.id}
                type="button"
                onClick={() => onSelectOccasion(isSelected ? "" : occ.name)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer",
                  isSelected
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                    : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
                )}
              >
                {occ.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Preferred Date */}
      <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-3">
        <div className="flex items-center gap-2 text-cocoa-900">
          <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
            <Calendar className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-serif text-base font-medium text-cocoa-950">
              When do you need it? (Optional)
            </h3>
            <p className="text-xs text-cocoa-800/80">
              Tell us your target celebration or pickup date.
            </p>
          </div>
        </div>

        <div className="max-w-xs space-y-2">
          <input
            type="date"
            min={minDateStr}
            value={preferredDate}
            onChange={(e) => onChangePreferredDate(e.target.value)}
            className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
          />
          <p className="text-[11px] text-cocoa-700/80 bg-parchment-medium/40 p-2 rounded-lg border border-cocoa-900/10">
            ⏳ <strong>Preferred date:</strong> We will confirm kitchen availability and baking slots with you directly on WhatsApp.
          </p>
        </div>
      </div>

      {/* 4. Special Instructions */}
      <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-3">
        <div className="flex items-center gap-2 text-cocoa-900">
          <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
            <MessageSquare className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-serif text-base font-medium text-cocoa-950">
              Anything else you&apos;d like us to know?
            </h3>
            <p className="text-xs text-cocoa-800/80">
              Tell us about the occasion, message, design idea or anything else you&apos;d like us to consider.
            </p>
          </div>
        </div>

        <textarea
          rows={3}
          placeholder="Tell us about the occasion, message, design idea or anything else you'd like us to consider."
          value={specialInstructions}
          onChange={(e) => onChangeSpecialInstructions(e.target.value)}
          maxLength={300}
          className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3 text-sm text-cocoa-950 placeholder:text-cocoa-700/50 focus:outline-none focus:ring-2 focus:ring-cocoa-700 focus:border-transparent transition-all leading-relaxed"
        />
        <div className="flex justify-between text-[11px] text-cocoa-700/60">
          <span>Keep it brief; we can also discuss over WhatsApp.</span>
          <span>{specialInstructions.length} / 300</span>
        </div>
      </div>
    </div>
  );
};
