"use client";

import React from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { BrownieStyle } from "@/types/customization";
import { cn } from "@/lib/utils";

interface StyleStepProps {
  styles: BrownieStyle[];
  selectedStyleId: string;
  onSelectStyle: (styleId: string) => void;
}

export const StyleStep: React.FC<StyleStepProps> = ({
  styles,
  selectedStyleId,
  onSelectStyle,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cocoa-700/80 mb-1">
          01 / Creation Style
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal">
          What are we making?
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-cocoa-800/80 leading-relaxed max-w-xl">
          Choose the style of your celebration piece. Every brownie is handcrafted from scratch in our boutique kitchen.
        </p>
      </div>

      {/* Style Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {styles.map((style) => {
          const isSelected = style.id === selectedStyleId;

          return (
            <button
              key={style.id}
              type="button"
              onClick={() => onSelectStyle(style.id)}
              aria-pressed={isSelected}
              className={cn(
                "group relative text-left rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col bg-cream-50/90 shadow-soft hover:shadow-elevated focus:outline-none focus:ring-2 focus:ring-cocoa-700",
                isSelected
                  ? "border-cocoa-900 ring-2 ring-cocoa-900 shadow-elevated"
                  : "border-cocoa-900/10 hover:border-cocoa-900/30"
              )}
            >
              {/* Image Preview */}
              <div className="relative w-full aspect-16/10 bg-parchment-medium/50 overflow-hidden">
                <Image
                  src={style.image}
                  alt={style.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                {/* Selected Checkmark Badge */}
                {isSelected && (
                  <span className="absolute top-3 right-3 bg-cocoa-900 text-cream-50 rounded-full p-1.5 shadow-soft ring-2 ring-cream-50 animate-in fade-in zoom-in-75 duration-200">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}

                {/* Tagline Over Image */}
                <div className="absolute bottom-2.5 left-3 right-3">
                  <span className="inline-block text-[10px] font-medium tracking-wider uppercase px-2 py-0.5 rounded-full bg-cream-50/90 text-cocoa-950 backdrop-blur-xs">
                    {style.tagline}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="font-serif text-lg text-cocoa-950 font-medium group-hover:text-cocoa-800 transition-colors">
                    {style.name}
                  </h3>
                  <p className="mt-1 text-xs text-cocoa-800/80 leading-relaxed line-clamp-2">
                    {style.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-cocoa-900/10 flex items-center justify-between text-[11px]">
                  <span className="text-cocoa-700/70 font-medium">
                    {style.supportsEggless ? "🌿 Eggless Available" : "Standard Couverture"}
                  </span>
                  <span
                    className={cn(
                      "font-semibold uppercase tracking-wider text-[10px] transition-colors",
                      isSelected ? "text-cocoa-900" : "text-cocoa-700/60 group-hover:text-cocoa-900"
                    )}
                  >
                    {isSelected ? "Selected ✓" : "Select Style &rarr;"}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
