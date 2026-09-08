"use client";

import React from "react";
import { ArrowLeft, ArrowRight, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomizationNavigationProps {
  currentStep: number;
  totalSteps: number;
  canProceed: boolean;
  missingFieldMessage?: string;
  onBack: () => void;
  onNext: () => void;
  className?: string;
}

export const CustomizationNavigation: React.FC<CustomizationNavigationProps> = ({
  currentStep,
  totalSteps,
  canProceed,
  missingFieldMessage,
  onBack,
  onNext,
  className,
}) => {
  const getNextButtonLabel = () => {
    switch (currentStep) {
      case 1:
        return "Continue to Flavour";
      case 2:
        return "Continue to Toppings";
      case 3:
        return "Continue to Size";
      case 4:
        return "Continue to Personalise";
      case 5:
        return "Continue to Extras";
      case 6:
        return "Review My Brownie";
      default:
        return "Continue";
    }
  };

  // Don't show regular continue button on step 6 (Review step has direct WhatsApp CTA)
  if (currentStep >= totalSteps) {
    return (
      <div className={cn("flex items-center justify-between pt-6 border-t border-cocoa-900/10", className)}>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-900 bg-cream-100 hover:bg-cream-200 border border-cocoa-900/20 transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-cocoa-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Extras</span>
        </button>
      </div>
    );
  }

  return (
    <div className={cn("pt-6 border-t border-cocoa-900/10 space-y-3", className)}>
      {/* Friendly validation explanation if unable to proceed */}
      {!canProceed && missingFieldMessage && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-blush-50 border border-blush-200 text-rose-800 text-xs animate-in fade-in slide-in-from-bottom-1">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{missingFieldMessage}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        {/* Back Button */}
        {currentStep > 1 ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider text-cocoa-900 bg-cream-100 hover:bg-cream-200 border border-cocoa-900/20 transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-cocoa-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        ) : (
          <div /> // Spacer
        )}

        {/* Continue Button */}
        <button
          type="button"
          onClick={onNext}
          className={cn(
            "inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-soft focus:outline-none focus:ring-2 focus:ring-cocoa-700 select-none",
            canProceed
              ? "bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 active:bg-cocoa-950 hover:shadow-elevated"
              : "bg-cocoa-900/60 text-cream-50/70 hover:bg-cocoa-900/80"
          )}
        >
          <span>{getNextButtonLabel()}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
