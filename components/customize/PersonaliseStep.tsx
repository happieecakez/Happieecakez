"use client";

import React, { useState } from "react";
import { Leaf, Type, Hash, Layers, Users, AlertCircle, Sparkles } from "lucide-react";
import { BrownieStyle, CustomizationFlavour } from "@/types/customization";
import { cn } from "@/lib/utils";

interface PersonaliseStepProps {
  style: BrownieStyle;
  flavours: CustomizationFlavour[];
  personalisationText: string;
  isEggless: boolean;
  quantity: number;
  boxFlavours: string[];
  onChangePersonalisationText: (text: string) => void;
  onToggleEggless: (isEggless: boolean) => void;
  onChangeQuantity: (qty: number) => void;
  onToggleBoxFlavour: (flavourName: string) => void;
}

export const PersonaliseStep: React.FC<PersonaliseStepProps> = ({
  style,
  flavours,
  personalisationText,
  isEggless,
  quantity,
  boxFlavours,
  onChangePersonalisationText,
  onToggleEggless,
  onChangeQuantity,
  onToggleBoxFlavour,
}) => {
  const [validationError, setValidationError] = useState<string>("");
  const [boxSelectionType, setBoxSelectionType] = useState<"single" | "mixed">(
    boxFlavours.length > 1 ? "mixed" : "single"
  );

  // Letter input handler
  const handleLetterChange = (val: string) => {
    // Check if input contains invalid chars
    if (/[^a-zA-Z\s]/.test(val)) {
      setValidationError("Please enter letters only (A-Z and spaces).");
    } else {
      setValidationError("");
    }
    // Filter and uppercase
    const filtered = val.replace(/[^a-zA-Z\s]/g, "").toUpperCase();
    if (filtered.length <= 15) {
      onChangePersonalisationText(filtered);
    }
  };

  // Number input handler
  const handleNumberChange = (val: string) => {
    if (/[^0-9]/.test(val)) {
      setValidationError("Please enter digits only (0-9).");
    } else {
      setValidationError("");
    }
    const filtered = val.replace(/[^0-9]/g, "");
    if (filtered.length <= 4) {
      onChangePersonalisationText(filtered);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cocoa-700/80 mb-1">
          04 / Personalisation & Details
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
          Make it personal.
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xl">
          Fine-tune the custom shapes, messages, and recipe requirements tailored for your event.
        </p>
      </div>

      {/* Style-Specific Inputs */}

      {/* 1. Letter Brownie */}
      {style.supportsLetters && (
        <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-cocoa-900">
            <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
              <Type className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-medium text-cocoa-950">
                Which letters would you like?
              </h3>
              <p className="text-xs text-cocoa-800/80">
                Spell out an initial, a monogram, or a word (e.g. &ldquo;HAPPY&rdquo;, &ldquo;MOM&rdquo;, &ldquo;AMORE&rdquo;).
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="relative">
              <input
                type="text"
                value={personalisationText}
                onChange={(e) => handleLetterChange(e.target.value)}
                placeholder="e.g. HAPPY"
                maxLength={15}
                className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3.5 text-lg font-serif tracking-widest uppercase text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 focus:border-transparent transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-cocoa-700/60">
                {personalisationText.length} / 15 letters
              </span>
            </div>

            {validationError ? (
              <p className="flex items-center gap-1.5 text-xs text-rose-700 font-medium animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{validationError}</span>
              </p>
            ) : (
              <p className="text-[11px] text-cocoa-700/70">
                Each letter shape is hand-molded and baked to uniform height and thickness.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 2. Number Brownie */}
      {style.supportsNumbers && (
        <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-cocoa-900">
            <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
              <Hash className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-medium text-cocoa-950">
                Which number would you like?
              </h3>
              <p className="text-xs text-cocoa-800/80">
                Celebrate a milestone birthday, anniversary, or special date (e.g. 1, 18, 21, 50, 100).
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="relative max-w-xs">
              <input
                type="text"
                value={personalisationText}
                onChange={(e) => handleNumberChange(e.target.value)}
                placeholder="e.g. 18"
                maxLength={4}
                className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3.5 text-xl font-serif font-semibold tracking-wider text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 focus:border-transparent transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-cocoa-700/60">
                {personalisationText.length} / 4 digits
              </span>
            </div>

            {validationError ? (
              <p className="flex items-center gap-1.5 text-xs text-rose-700 font-medium animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{validationError}</span>
              </p>
            ) : (
              <p className="text-[11px] text-cocoa-700/70">
                Double digits (e.g. 18, 21, 30) are hand-carved as dual celebration shapes.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 3. Brownie Box Flavour Choice */}
      {style.supportsMultipleFlavours && (
        <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-cocoa-900">
            <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-medium text-cocoa-950">
                Flavour Arrangement in Box
              </h3>
              <p className="text-xs text-cocoa-800/80">
                Choose whether your box contains one single flavour or an assorted mix of favourites.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setBoxSelectionType("single");
                boxFlavours.forEach((f) => onToggleBoxFlavour(f));
              }}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer",
                boxSelectionType === "single"
                  ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                  : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
              )}
            >
              Single Flavour Box
            </button>
            <button
              type="button"
              onClick={() => setBoxSelectionType("mixed")}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer",
                boxSelectionType === "mixed"
                  ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                  : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
              )}
            >
              Mixed Assorted Flavours
            </button>
          </div>

          {boxSelectionType === "mixed" && (
            <div className="pt-3 border-t border-cocoa-900/10 space-y-2">
              <p className="text-xs font-semibold text-cocoa-900 uppercase tracking-wider">
                Select flavours to include in the box:
              </p>
              <div className="flex flex-wrap gap-2">
                {flavours
                  .filter((f) => !f.isCustom)
                  .map((f) => {
                    const isPicked = boxFlavours.includes(f.name);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onToggleBoxFlavour(f.name)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5",
                          isPicked
                            ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                            : "bg-parchment-light text-cocoa-800 border-cocoa-900/15 hover:bg-cream-100"
                        )}
                      >
                        {isPicked && <span>✓</span>}
                        <span>{f.name}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Individual Brownies Quantity Stepper */}
      {style.supportsQuantity && (
        <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-cocoa-900">
            <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-medium text-cocoa-950">
                Quantity of Individual Packs
              </h3>
              <p className="text-xs text-cocoa-800/80">
                Minimum order: {style.minQuantity ?? 6} packs for handcrafted single packaging.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center bg-parchment-light border border-cocoa-900/20 rounded-xl overflow-hidden p-1 shadow-xs">
              <button
                type="button"
                onClick={() => onChangeQuantity(Math.max((style.minQuantity ?? 6), quantity - 1))}
                disabled={quantity <= (style.minQuantity ?? 6)}
                className="w-10 h-10 flex items-center justify-center text-lg font-bold text-cocoa-900 hover:bg-cream-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-14 text-center font-mono font-semibold text-base text-cocoa-950">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onChangeQuantity(quantity + 1)}
                className="w-10 h-10 flex items-center justify-center text-lg font-bold text-cocoa-900 hover:bg-cream-100 rounded-lg transition-colors"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {[6, 12, 24, 50, 100].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeQuantity(preset)}
                  className={cn(
                    "px-3 py-1.5 text-xs rounded-lg border font-medium transition-all cursor-pointer",
                    quantity === preset
                      ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                      : "bg-parchment-light text-cocoa-800 border-cocoa-900/15 hover:bg-cream-100"
                  )}
                >
                  {preset} packs
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Message on Slab / Classic */}
      {(style.id === "slab-brownie" || style.id === "classic-brownie") && (
        <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-3">
          <div className="flex items-center gap-2 text-cocoa-900">
            <span className="p-1.5 rounded-lg bg-cocoa-900/10 text-cocoa-900">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-medium text-cocoa-950">
                Optional Message on Brownie
              </h3>
              <p className="text-xs text-cocoa-800/80">
                Piped in white chocolate ganache or written on an edible chocolate plaque.
              </p>
            </div>
          </div>

          <input
            type="text"
            placeholder="e.g., 'Happy Birthday Grandma!', 'Congratulations!'"
            value={personalisationText}
            onChange={(e) => onChangePersonalisationText(e.target.value)}
            maxLength={35}
            className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3 text-sm text-cocoa-950 placeholder:text-cocoa-700/50 focus:outline-none focus:ring-2 focus:ring-cocoa-700 focus:border-transparent transition-all"
          />
        </div>
      )}

      {/* 6. Eggless Dietary Choice */}
      {style.supportsEggless && (
        <div className="p-6 rounded-2xl bg-cream-50/90 border border-cocoa-900/15 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-cocoa-900">
            <span className="p-1.5 rounded-lg bg-sage-600/15 text-sage-800">
              <Leaf className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-medium text-cocoa-950">
                Dietary Preference (Eggless Option)
              </h3>
              <p className="text-xs text-cocoa-800/80">
                Happiee-Cakez bakes genuine 100% vegetarian eggless brownies with identical fudginess.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Standard Regular */}
            <button
              type="button"
              onClick={() => onToggleEggless(false)}
              className={cn(
                "p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2",
                !isEggless
                  ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                  : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
              )}
            >
              <div>
                <p className="font-medium text-sm">Standard Couverture</p>
                <p
                  className={cn(
                    "text-xs mt-0.5",
                    !isEggless ? "text-cream-100/80" : "text-cocoa-700/70"
                  )}
                >
                  Classic bakery recipe with fresh eggs for rich crumb.
                </p>
              </div>
              <span
                className={cn(
                  "w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                  !isEggless ? "border-cream-50 bg-cream-50 text-cocoa-950" : "border-cocoa-900/30"
                )}
              >
                {!isEggless && "✓"}
              </span>
            </button>

            {/* 100% Eggless */}
            <button
              type="button"
              onClick={() => onToggleEggless(true)}
              className={cn(
                "p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2",
                isEggless
                  ? "bg-sage-700 text-cream-50 border-sage-700 shadow-soft"
                  : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
              )}
            >
              <div>
                <p className="font-medium text-sm flex items-center gap-1.5">
                  <span>🌿 100% Eggless</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-sage-800 text-white uppercase font-bold tracking-wider">
                    Pure Veg
                  </span>
                </p>
                <p
                  className={cn(
                    "text-xs mt-0.5",
                    isEggless ? "text-cream-100/90" : "text-cocoa-700/70"
                  )}
                >
                  Pure vegetarian recipe. Zero eggs, ultra fudgy texture.
                </p>
              </div>
              <span
                className={cn(
                  "w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                  isEggless ? "border-cream-50 bg-cream-50 text-sage-900" : "border-cocoa-900/30"
                )}
              >
                {isEggless && "✓"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
