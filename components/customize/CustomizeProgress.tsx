"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepDef {
  number: number;
  label: string;
  shortLabel: string;
}

const STEPS: StepDef[] = [
  { number: 1, label: "Style", shortLabel: "Style" },
  { number: 2, label: "Flavour", shortLabel: "Flavour" },
  { number: 3, label: "Toppings", shortLabel: "Toppings" },
  { number: 4, label: "Size", shortLabel: "Size" },
  { number: 5, label: "Personalise", shortLabel: "Personalise" },
  { number: 6, label: "Extras", shortLabel: "Extras" },
  { number: 7, label: "Review", shortLabel: "Review" },
];

interface CustomizeProgressProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
  maxAccessibleStep: number;
}

export const CustomizeProgress: React.FC<CustomizeProgressProps> = ({
  currentStep,
  onStepClick,
  maxAccessibleStep,
}) => {
  return (
    <div className="w-full">
      {/* Mobile Compact Progress Bar */}
      <div className="block md:hidden">
        <div className="flex items-center justify-between text-xs text-cocoa-900 mb-2">
          <span className="font-serif font-medium text-cocoa-950">
            Step {currentStep} of {STEPS.length}:{" "}
            <span className="font-sans font-semibold text-cocoa-700">
              {STEPS[currentStep - 1]?.label}
            </span>
          </span>
          <span className="text-[11px] text-cocoa-700/70 font-mono">
            {Math.round((currentStep / STEPS.length) * 100)}%
          </span>
        </div>

        {/* Compact Dot-and-Line Indicator */}
        <div className="flex items-center justify-between gap-1.5 px-1 py-1">
          {STEPS.map((s, idx) => {
            const isCompleted = s.number < currentStep;
            const isCurrent = s.number === currentStep;
            const canClick = s.number <= maxAccessibleStep;

            return (
              <React.Fragment key={s.number}>
                <button
                  type="button"
                  onClick={() => canClick && onStepClick?.(s.number)}
                  disabled={!canClick}
                  aria-label={`Go to step ${s.number}: ${s.label}`}
                  className={cn(
                    "relative flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cocoa-700",
                    isCurrent
                      ? "w-7 h-7 bg-cocoa-900 text-cream-50 font-semibold text-xs ring-2 ring-cocoa-900 ring-offset-2 ring-offset-parchment-light shadow-soft"
                      : isCompleted
                      ? "w-6 h-6 bg-sage-600 text-white text-[10px]"
                      : "w-5 h-5 bg-cream-200/90 text-cocoa-700/60 text-[10px] border border-cocoa-900/10",
                    !canClick && "cursor-not-allowed opacity-60"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <span>{s.number}</span>
                  )}
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={cn(
                      "flex-1 h-[2px] rounded-full transition-colors duration-200",
                      idx < currentStep - 1 ? "bg-sage-600" : "bg-cocoa-900/15"
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Desktop Step Pipeline */}
      <nav
        aria-label="Customization Steps"
        className="hidden md:flex items-center justify-between bg-cream-50/80 backdrop-blur-xs rounded-2xl p-4 border border-cocoa-900/10 shadow-soft"
      >
        <ol className="flex items-center w-full justify-between">
          {STEPS.map((step, idx) => {
            const isCompleted = step.number < currentStep;
            const isCurrent = step.number === currentStep;
            const isAccessible = step.number <= maxAccessibleStep;

            return (
              <li
                key={step.number}
                className={cn(
                  "flex items-center",
                  idx < STEPS.length - 1 ? "flex-1" : ""
                )}
              >
                <button
                  type="button"
                  onClick={() => isAccessible && onStepClick?.(step.number)}
                  disabled={!isAccessible}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "group flex items-center gap-3 text-left transition-all duration-200 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-cocoa-700",
                    isAccessible ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                  )}
                >
                  {/* Step Badge */}
                  <span
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-200",
                      isCurrent
                        ? "bg-cocoa-900 text-cream-50 ring-2 ring-cocoa-900 ring-offset-2 ring-offset-cream-50 shadow-soft"
                        : isCompleted
                        ? "bg-sage-600 text-white group-hover:bg-sage-700 shadow-xs"
                        : "bg-parchment-light text-cocoa-700/60 border border-cocoa-900/15 group-hover:bg-cream-100"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <span>0{step.number}</span>
                    )}
                  </span>

                  {/* Step Label */}
                  <div className="flex flex-col">
                    <span
                      className={cn(
                        "text-[10px] uppercase font-bold tracking-wider transition-colors",
                        isCurrent
                          ? "text-cocoa-700"
                          : isCompleted
                          ? "text-sage-700"
                          : "text-cocoa-700/50"
                      )}
                    >
                      Step 0{step.number}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-serif font-medium transition-colors whitespace-nowrap",
                        isCurrent
                          ? "text-cocoa-950 font-semibold underline underline-offset-4 decoration-cocoa-700"
                          : isCompleted
                          ? "text-cocoa-900"
                          : "text-cocoa-700/60"
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                </button>

                {/* Connector Line */}
                {idx < STEPS.length - 1 && (
                  <div
                    className={cn(
                      "flex-1 h-[2px] mx-3 transition-colors duration-300",
                      idx < currentStep - 1 ? "bg-sage-600/70" : "bg-cocoa-900/15"
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};
