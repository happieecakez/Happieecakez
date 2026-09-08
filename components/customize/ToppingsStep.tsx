"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  CustomizationTopping,
  CustomizationFlavour,
  ToppingCategory,
} from "@/types/customization";
import { Sparkles, Check, HeartHandshake } from "lucide-react";

interface ToppingsStepProps {
  toppings: CustomizationTopping[];
  selectedFlavour?: CustomizationFlavour;
  selectedToppingIds: string[];
  onToggleTopping: (toppingId: string) => void;
}

const CATEGORY_TABS: { id: "all" | ToppingCategory; label: string }[] = [
  { id: "all", label: "All Toppings" },
  { id: "nuts", label: "Gourmet Nuts" },
  { id: "crunch", label: "Crunch & Biscuits" },
  { id: "drizzle", label: "Artisanal Drizzles" },
  { id: "spread", label: "Gourmet Spreads" },
  { id: "decoration", label: "Festive Decor" },
];

export const ToppingsStep: React.FC<ToppingsStepProps> = ({
  toppings,
  selectedFlavour,
  selectedToppingIds,
  onToggleTopping,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<"all" | ToppingCategory>("all");

  // Determine which toppings are recommended for the currently chosen flavour
  const recommendedIds = useMemo(() => {
    if (!selectedFlavour) return new Set<string>();
    const ids = new Set<string>(selectedFlavour.recommendedToppingIds || []);
    // Also include toppings that recommend this flavour
    toppings.forEach((t) => {
      if (t.recommendedFlavourIds?.includes(selectedFlavour.id)) {
        ids.add(t.id);
      }
    });
    return ids;
  }, [selectedFlavour, toppings]);

  // Filter toppings by category
  const displayedToppings = useMemo(() => {
    if (selectedCategory === "all") return toppings;
    return toppings.filter((t) => t.category === selectedCategory);
  }, [toppings, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Editorial Step Intro */}
      <div className="space-y-1">
        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa-950">
          Adorn With Gourmet Toppings
        </h3>
        <p className="text-xs sm:text-sm text-cocoa-800/80 leading-relaxed">
          Select one or multiple artisanal toppings, roasted nuts, or ganache drizzles to elevate your brownie.
        </p>
      </div>

      {/* Smart Flavour Pairing Recommendation Callout */}
      {selectedFlavour && recommendedIds.size > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-cocoa-900 flex items-start gap-3 shadow-2xs">
          <HeartHandshake className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <span className="font-bold text-cocoa-950 block">
              Chef&apos;s Recommended Pairings for {selectedFlavour.name}:
            </span>
            <p className="text-cocoa-800/90 leading-relaxed">
              Our master bakers suggest pairing with{" "}
              <strong>
                {toppings
                  .filter((t) => recommendedIds.has(t.id))
                  .map((t) => t.name)
                  .join(", ")}
              </strong>{" "}
              for balanced texture and flavour harmony.
            </p>
          </div>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === tab.id
                ? "bg-cocoa-900 text-cream-50 shadow-soft"
                : "bg-cream-50 text-cocoa-800 hover:bg-parchment-medium border border-cocoa-900/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Visual Topping Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {displayedToppings.map((topping) => {
          const isSelected = selectedToppingIds.includes(topping.id);
          const isRecommended = recommendedIds.has(topping.id);

          return (
            <div
              key={topping.id}
              onClick={() => onToggleTopping(topping.id)}
              className={`group relative rounded-2xl overflow-hidden border-2 transition-all cursor-pointer flex flex-col justify-between bg-cream-50 shadow-2xs hover:shadow-soft text-left ${
                isSelected
                  ? "border-cocoa-900 ring-2 ring-cocoa-900/15"
                  : "border-cocoa-900/10 hover:border-cocoa-900/30"
              }`}
            >
              {/* Topping Food Image */}
              <div className="relative aspect-4/3 w-full bg-parchment-medium/50 overflow-hidden">
                <Image
                  src={topping.image}
                  alt={topping.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 250px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Selected Checkmark Badge */}
                <div
                  className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-cocoa-900 text-cream-50 shadow-soft"
                      : "bg-cream-50/80 backdrop-blur-xs text-transparent border border-cocoa-900/20"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </div>

                {/* Recommended Tag */}
                {isRecommended && (
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-amber-400 text-cocoa-950 text-[9px] font-bold uppercase tracking-wider shadow-xs flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-cocoa-900" />
                    <span>Popular Pairing</span>
                  </div>
                )}
              </div>

              {/* Topping Content */}
              <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-serif text-xs sm:text-sm font-semibold text-cocoa-950 line-clamp-1">
                      {topping.name}
                    </h4>
                  </div>
                  <p className="text-[11px] text-cocoa-700/80 line-clamp-2 mt-0.5 leading-snug">
                    {topping.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-cocoa-900/5 text-[10px] text-cocoa-700 font-medium">
                  <span className="capitalize">{topping.category}</span>
                  <span className={isSelected ? "font-bold text-cocoa-950" : "text-cocoa-700/60"}>
                    {isSelected ? "Selected ✓" : "Tap to add"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
