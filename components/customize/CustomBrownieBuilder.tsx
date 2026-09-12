"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, RotateCcw } from "lucide-react";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  WeightOption,
  AddOnOption,
  OccasionOption,
  CustomizationState,
} from "@/types/customization";
import {
  visualBrownieStyles,
  visualFlavours,
  visualToppings,
  visualOccasions,
} from "@/data/customizationAssets";
import { weightOptions, customizationAddOns } from "@/data/customization";
import { CustomizeProgress } from "./CustomizeProgress";
import { StyleStep } from "./StyleStep";
import { FlavourStep } from "./FlavourStep";
import { ToppingsStep } from "./ToppingsStep";
import { SizeStep } from "./SizeStep";
import { PersonaliseStep } from "./PersonaliseStep";
import { ExtrasStep } from "./ExtrasStep";
import { ReviewStep } from "./ReviewStep";
import { CustomizationSummary } from "./CustomizationSummary";
import { CustomizationNavigation } from "./CustomizationNavigation";
import { EnquirySuccessModal } from "./EnquirySuccessModal";
import { trackClientEvent } from "@/lib/analytics/client";

const STORAGE_KEY = "happiee_cakez_custom_builder";

interface CustomBrownieBuilderProps {
  initialStyles: BrownieStyle[];
  initialFlavours: CustomizationFlavour[];
  initialToppings?: CustomizationTopping[];
  initialWeights: WeightOption[];
  initialAddOns: AddOnOption[];
  initialOccasions: OccasionOption[];
}

const DEFAULT_STATE: CustomizationState = {
  styleId: "classic-brownie",
  flavourId: "classic-fudge",
  customFlavourText: "",
  boxFlavours: [],
  selectedToppings: [],
  weightId: "weight-500g",
  customWeightText: "",
  isEggless: false,
  personalisationText: "",
  quantity: 6,
  selectedExtras: [],
  occasion: "",
  preferredDate: "",
  specialInstructions: "",
  previewMode: "layered",
  previewStatus: "idle",
};

export const CustomBrownieBuilder: React.FC<CustomBrownieBuilderProps> = ({
  initialStyles,
  initialFlavours,
  initialToppings = visualToppings,
  initialWeights,
  initialAddOns,
  initialOccasions,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxAccessibleStep, setMaxAccessibleStep] = useState<number>(1);
  const [state, setState] = useState<CustomizationState>(DEFAULT_STATE);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // 1. Safe localStorage Hydration
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && parsed.styleId) {
          setState((prev) => ({
            ...prev,
            ...parsed,
            selectedToppings: Array.isArray(parsed.selectedToppings)
              ? parsed.selectedToppings
              : [],
          }));
          if (parsed.savedStep && typeof parsed.savedStep === "number") {
            setCurrentStep(Math.min(parsed.savedStep, 7));
            setMaxAccessibleStep(Math.min(parsed.savedStep, 7));
          }
        }
      }
    } catch {
      // Gracefully reset on corrupted storage
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsHydrated(true);
    }
  }, []);
 
  // Track customizer open event
  useEffect(() => {
    trackClientEvent("customizer_open", { source: "customizer_page" });
  }, []);

  // 2. Persist state changes to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, savedStep: currentStep })
      );
    } catch {
      // Ignore quota errors safely
    }
  }, [state, currentStep, isHydrated]);

  const styles = initialStyles && initialStyles.length > 0 ? initialStyles : visualBrownieStyles;
  const flavours = initialFlavours && initialFlavours.length > 0 ? initialFlavours : visualFlavours;
  const toppings = initialToppings && initialToppings.length > 0 ? initialToppings : visualToppings;
  const weights = initialWeights && initialWeights.length > 0 ? initialWeights : weightOptions;
  const addOns = initialAddOns && initialAddOns.length > 0 ? initialAddOns : customizationAddOns;
  const occasions = initialOccasions && initialOccasions.length > 0 ? initialOccasions : visualOccasions;

  // Derived selections
  const currentStyle =
    styles.find((s) => s.id === state.styleId) || styles[0] || visualBrownieStyles[0];

  const currentFlavour =
    flavours.find((f) => f.id === state.flavourId) || flavours[0] || visualFlavours[0];

  const compatibleToppings = toppings.filter(
    (t) =>
      !t.compatibleStyles ||
      t.compatibleStyles.length === 0 ||
      t.compatibleStyles.includes(state.styleId)
  );

  const selectedToppingObjects = toppings.filter((t) =>
    state.selectedToppings?.includes(t.id)
  );

  const currentOccasion = occasions.find(
    (o) => o.id === state.occasion || o.name === state.occasion
  );

  const styleWeights = weights.filter((w) =>
    currentStyle?.supportedWeights && currentStyle.supportedWeights.length > 0
      ? currentStyle.supportedWeights.includes(w.id)
      : true
  );

  const currentWeight =
    styleWeights.find((w) => w.id === state.weightId) ||
    styleWeights[0] ||
    weights[0];

  const selectedAddOnObjects = addOns.filter((a) =>
    state.selectedExtras.includes(a.id)
  );

  // When style changes, ensure valid weight and clean irrelevant toppings & personalisation
  const handleSelectStyle = (styleId: string) => {
    const newStyle = styles.find((s) => s.id === styleId);
    let newWeightId = state.weightId;

    if (newStyle && newStyle.supportedWeights && newStyle.supportedWeights.length > 0) {
      if (!newStyle.supportedWeights.includes(newWeightId)) {
        newWeightId = newStyle.supportedWeights[0];
      }
    }

    const newCompatibleToppingIds = toppings
      .filter(
        (t) =>
          !t.compatibleStyles ||
          t.compatibleStyles.length === 0 ||
          t.compatibleStyles.includes(styleId)
      )
      .map((t) => t.id);

    setState((prev) => ({
      ...prev,
      styleId,
      weightId: newWeightId,
      selectedToppings: (prev.selectedToppings || []).filter((id) =>
        newCompatibleToppingIds.includes(id)
      ),
      personalisationText:
        newStyle?.supportsLetters || newStyle?.supportsNumbers
          ? prev.personalisationText
          : "",
      quantity: newStyle?.minQuantity ?? 6,
    }));
  };

  // Enhanced visual preview request handler
  const handleRequestEnhancedPreview = async () => {
    trackClientEvent("customizer_preview_requested", {
      metadata: {
        styleId: state.styleId,
        flavourId: state.flavourId,
        toppingsCount: state.selectedToppings?.length || 0,
      },
    });
    setState((p) => ({ ...p, previewStatus: "generating" }));
    try {
      const res = await fetch("/api/customize/generate-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          styleId: state.styleId,
          styleName: currentStyle?.name,
          shape: currentStyle?.name,
          flavourId: state.flavourId,
          flavourName: currentFlavour?.isCustom ? state.customFlavourText : currentFlavour?.name,
          customFlavourText: state.customFlavourText,
          weightId: state.weightId,
          size: currentWeight?.label || "500g",
          selectedToppings: state.selectedToppings,
          selectedExtras: state.selectedExtras,
          decorations: selectedAddOnObjects.map((a) => a.name),
          personalisationText: state.personalisationText,
          isEggless: state.isEggless,
          theme: state.occasion || currentOccasion?.name,
          occasion: state.occasion || currentOccasion?.name,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const url = data.previewImageUrl || data.previewUrl;
        if (url) {
          trackClientEvent("customizer_preview_success", {
            metadata: {
              cached: Boolean(data.cached),
              previewUrl: url,
            },
          });
          setState((p) => ({
            ...p,
            previewImageUrl: url,
            previewStatus: "success",
            previewMode: "enhanced",
          }));
          return;
        }
      }
      trackClientEvent("customizer_preview_failed", {
        metadata: { reason: "non-200 or missing previewUrl" },
      });
      setState((p) => ({ ...p, previewStatus: "fallback" }));
    } catch {
      trackClientEvent("customizer_preview_failed", {
        metadata: { reason: "network_error" },
      });
      setState((p) => ({ ...p, previewStatus: "fallback" }));
    }
  };

  // Step validation rules (7-step journey)
  const validateStep = (step: number): { valid: boolean; message?: string } => {
    switch (step) {
      case 1:
        if (!state.styleId) {
          return { valid: false, message: "Please choose a brownie creation style." };
        }
        return { valid: true };

      case 2:
        if (!state.flavourId) {
          return { valid: false, message: "Please pick your preferred flavour." };
        }
        if (state.flavourId === "custom-flavour" && !state.customFlavourText?.trim()) {
          return {
            valid: false,
            message: "Please describe your custom flavour idea in the input field.",
          };
        }
        return { valid: true };

      case 3:
        // Toppings are optional — customers can choose none, one, or several
        return { valid: true };

      case 4:
        if (!state.weightId) {
          return { valid: false, message: "Please select a size or portion." };
        }
        if (state.weightId === "weight-custom" && !state.customWeightText?.trim()) {
          return {
            valid: false,
            message: "Please specify your required custom weight or guest count.",
          };
        }
        return { valid: true };

      case 5:
        if (currentStyle.supportsLetters && !state.personalisationText?.trim()) {
          return {
            valid: false,
            message: "Please enter the letters/word you would like written.",
          };
        }
        if (currentStyle.supportsNumbers && !state.personalisationText?.trim()) {
          return {
            valid: false,
            message: "Please enter the number you are celebrating.",
          };
        }
        if (
          currentStyle.supportsQuantity &&
          state.quantity < (currentStyle.minQuantity ?? 6)
        ) {
          return {
            valid: false,
            message: `Minimum order for individual packs is ${
              currentStyle.minQuantity ?? 6
            }.`,
          };
        }
        return { valid: true };

      case 6:
        // Extras, Occasion, Preferred Date, Special Instructions are all optional
        return { valid: true };

      default:
        return { valid: true };
    }
  };

  const stepCheck = validateStep(currentStep);

  const handleNext = () => {
    if (!stepCheck.valid) return;
    const next = Math.min(currentStep + 1, 7);
    setCurrentStep(next);
    setMaxAccessibleStep((prev) => Math.max(prev, next));
    window.scrollTo({ top: 160, behavior: "smooth" });
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 160, behavior: "smooth" });
  };

  const handleStepClick = (step: number) => {
    if (step <= maxAccessibleStep) {
      setCurrentStep(step);
      window.scrollTo({ top: 160, behavior: "smooth" });
    }
  };

  // When WhatsApp enquiry is submitted
  const handleSendEnquiry = () => {
    trackClientEvent("customizer_whatsapp_clicked", {
      metadata: {
        styleId: state.styleId,
        flavourId: state.flavourId,
        toppingsCount: state.selectedToppings?.length || 0,
      },
    });
    // Clear temporary persistence per instructions
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Safe ignore
    }
    setIsSuccessModalOpen(true);
  };

  const handleResetBuilder = () => {
    if (window.confirm("Start fresh? This will reset all selected options.")) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Safe ignore
      }
      setState(DEFAULT_STATE);
      setCurrentStep(1);
      setMaxAccessibleStep(1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Progress Bar & Header Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-900">
              Interactive Confectionery Atelier
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetBuilder}
            className="inline-flex items-center gap-1.5 text-xs text-cocoa-700/70 hover:text-cocoa-950 font-medium cursor-pointer transition-colors p-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start Fresh</span>
          </button>
        </div>

        <CustomizeProgress
          currentStep={currentStep}
          onStepClick={handleStepClick}
          maxAccessibleStep={maxAccessibleStep}
        />
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Active Step (7 Cols on desktop) */}
        <div className="lg:col-span-7 bg-cream-50/70 rounded-3xl p-6 sm:p-8 border border-cocoa-900/10 shadow-soft space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {currentStep === 1 && (
                <StyleStep
                  styles={styles}
                  selectedStyleId={state.styleId}
                  onSelectStyle={handleSelectStyle}
                />
              )}

              {currentStep === 2 && (
                <FlavourStep
                  flavours={flavours}
                  selectedFlavourId={state.flavourId}
                  customFlavourText={state.customFlavourText}
                  onSelectFlavour={(id) => {
                    trackClientEvent("customizer_flavour_selected", {
                      metadata: { flavourId: id },
                    });
                    setState((p) => ({ ...p, flavourId: id }));
                  }}
                  onChangeCustomFlavourText={(text) =>
                    setState((p) => ({ ...p, customFlavourText: text }))
                  }
                />
              )}

              {currentStep === 3 && (
                <ToppingsStep
                  toppings={compatibleToppings}
                  selectedFlavour={currentFlavour}
                  selectedToppingIds={state.selectedToppings || []}
                  onToggleTopping={(toppingId) => {
                    trackClientEvent("customizer_topping_selected", {
                      metadata: { toppingId },
                    });
                    setState((p) => {
                      const prev = p.selectedToppings || [];
                      const exists = prev.includes(toppingId);
                      return {
                        ...p,
                        selectedToppings: exists
                          ? prev.filter((id) => id !== toppingId)
                          : [...prev, toppingId],
                      };
                    });
                  }}
                />
              )}

              {currentStep === 4 && (
                <SizeStep
                  weights={styleWeights}
                  selectedWeightId={state.weightId}
                  customWeightText={state.customWeightText}
                  onSelectWeight={(id) =>
                    setState((p) => ({ ...p, weightId: id }))
                  }
                  onChangeCustomWeightText={(text) =>
                    setState((p) => ({ ...p, customWeightText: text }))
                  }
                />
              )}

              {currentStep === 5 && (
                <PersonaliseStep
                  style={currentStyle}
                  flavours={flavours}
                  personalisationText={state.personalisationText || ""}
                  isEggless={state.isEggless}
                  quantity={state.quantity}
                  boxFlavours={state.boxFlavours || []}
                  onChangePersonalisationText={(text) =>
                    setState((p) => ({ ...p, personalisationText: text }))
                  }
                  onToggleEggless={(eggless) =>
                    setState((p) => ({ ...p, isEggless: eggless }))
                  }
                  onChangeQuantity={(qty) =>
                    setState((p) => ({ ...p, quantity: qty }))
                  }
                  onToggleBoxFlavour={(flavourName) =>
                    setState((p) => {
                      const prevFlavours = p.boxFlavours || [];
                      const exists = prevFlavours.includes(flavourName);
                      return {
                        ...p,
                        boxFlavours: exists
                          ? prevFlavours.filter((f) => f !== flavourName)
                          : [...prevFlavours, flavourName],
                      };
                    })
                  }
                />
              )}

              {currentStep === 6 && (
                <ExtrasStep
                  addOns={addOns}
                  occasions={occasions}
                  selectedExtras={state.selectedExtras}
                  selectedOccasion={state.occasion}
                  preferredDate={state.preferredDate}
                  specialInstructions={state.specialInstructions}
                  onToggleExtra={(id) =>
                    setState((p) => {
                      const exists = p.selectedExtras.includes(id);
                      return {
                        ...p,
                        selectedExtras: exists
                          ? p.selectedExtras.filter((e) => e !== id)
                          : [...p.selectedExtras, id],
                      };
                    })
                  }
                  onSelectOccasion={(occ) =>
                    setState((p) => ({ ...p, occasion: occ }))
                  }
                  onChangePreferredDate={(date) =>
                    setState((p) => ({ ...p, preferredDate: date }))
                  }
                  onChangeSpecialInstructions={(notes) =>
                    setState((p) => ({ ...p, specialInstructions: notes }))
                  }
                />
              )}

              {currentStep === 7 && (
                <ReviewStep
                  style={currentStyle}
                  flavour={currentFlavour}
                  customFlavourText={state.customFlavourText}
                  selectedToppings={selectedToppingObjects}
                  weight={currentWeight}
                  customWeightText={state.customWeightText}
                  isEggless={state.isEggless}
                  personalisationText={state.personalisationText || ""}
                  quantity={state.quantity}
                  selectedAddOns={selectedAddOnObjects}
                  occasion={state.occasion}
                  occasionOption={currentOccasion}
                  preferredDate={state.preferredDate}
                  specialInstructions={state.specialInstructions}
                  previewImageUrl={state.previewImageUrl}
                  previewStatus={state.previewStatus}
                  onRequestEnhancedPreview={handleRequestEnhancedPreview}
                  onSendEnquiry={handleSendEnquiry}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <CustomizationNavigation
            currentStep={currentStep}
            totalSteps={7}
            canProceed={stepCheck.valid}
            missingFieldMessage={stepCheck.message}
            onBack={handleBack}
            onNext={handleNext}
          />
        </div>

        {/* Right Column: Live Summary & Pre-order Guidelines (5 Cols on desktop) */}
        <div className="lg:col-span-5 space-y-6">
          <CustomizationSummary
            style={currentStyle}
            flavour={currentFlavour}
            customFlavourText={state.customFlavourText}
            selectedToppings={selectedToppingObjects}
            weight={currentWeight}
            customWeightText={state.customWeightText}
            isEggless={state.isEggless}
            personalisationText={state.personalisationText}
            quantity={state.quantity}
            selectedAddOns={selectedAddOnObjects}
            occasion={state.occasion}
            occasionOption={currentOccasion}
            preferredDate={state.preferredDate}
            specialInstructions={state.specialInstructions}
            previewImageUrl={state.previewImageUrl}
            previewStatus={state.previewStatus}
            onRequestEnhancedPreview={handleRequestEnhancedPreview}
            onSendWhatsAppEnquiry={handleSendEnquiry}
            showVisualPreview={currentStep < 7}
          />

          {/* Bakery Atelier Guidelines */}
          <div className="bg-cream-50/90 rounded-2xl p-5 border border-cocoa-900/10 shadow-soft space-y-3">
            <h4 className="font-serif text-sm text-cocoa-950 font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-cocoa-700" />
              <span>Small-Batch Baking Notice</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-cocoa-800/80 leading-relaxed">
              <li>• <strong>Letter & Number Brownies:</strong> Require 24–48 hours advance notice for hand carving and ganache setting.</li>
              <li>• <strong>Couverture Quality:</strong> We bake exclusively with real chocolate butter, avoiding compound fats.</li>
              <li>• <strong>100% Manual Confirmation:</strong> We verify availability and timings on WhatsApp before finalizing.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <EnquirySuccessModal
        isOpen={isSuccessModalOpen}
        onEdit={() => setIsSuccessModalOpen(false)}
      />
    </div>
  );
};

export default CustomBrownieBuilder;

