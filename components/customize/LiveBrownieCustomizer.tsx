"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Check,
  RotateCcw,
  Sparkles,
  Layers,
  Wand2,
  ShieldCheck,
  Box,
} from "lucide-react";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  WeightOption,
  AddOnOption,
  OccasionOption,
  CustomBrownieEnquiry,
  CanonicalCustomization,
  BoxPieceConfig,
} from "@/types/customization";
import { resolveBrownieComposition } from "@/lib/customizer/compositionEngine";
import { calculateBrowniePrice } from "@/lib/customizer/priceCalculator";
import { LiveBrowniePreview } from "./LiveBrowniePreview";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import { trackClientEvent } from "@/lib/analytics/client";

const STORAGE_KEY = "happiee_cakez_live_customizer";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MILESTONE_NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "18", "21", "23", "25", "30", "40", "50"];

const DEFAULT_BOX_TOPPINGS = [
  "oreo-crumbs",
  "biscoff-crumbs",
  "pistachios",
  "hazelnuts",
  "choc-chips",
  "strawberries",
];

const DRIZZLE_OPTIONS = [
  {
    id: "none",
    name: "No Drizzle",
    subtitle: "Pure crinkle crust",
    image: "/customizer/previews/classic-pure-fudge.jpg",
    color: "#2d1810",
  },
  {
    id: "choc-drizzle",
    name: "70% Dark Ganache",
    subtitle: "Belgian chocolate glaze",
    image: "/customizer/drizzles/dark-ganache.jpg",
    color: "#1c0d08",
  },
  {
    id: "salted-caramel-drizzle",
    name: "Salted Caramel",
    subtitle: "Golden butter ribbons",
    image: "/customizer/drizzles/salted-caramel.jpg",
    color: "#c67d26",
  },
  {
    id: "white-choc-drizzle",
    name: "White Chocolate",
    subtitle: "Silky cocoa drizzle",
    image: "/customizer/drizzles/white-chocolate.jpg",
    color: "#edd8b4",
  },
];

const DEFAULT_CUSTOMIZATION: CanonicalCustomization = {
  style: "classic-brownie",
  shape: "square",
  flavour: "classic-fudge",
  customFlavourText: "",
  size: "weight-500g",
  toppings: [],
  drizzle: "none",
  decorations: [],
  theme: "birthday",
  text: "",
  eggless: false,
  extras: [],
  preferredDate: "",
  specialInstructions: "",
  boxConfiguration: DEFAULT_BOX_TOPPINGS.map((toppingId, pieceIndex) => ({
    pieceIndex,
    toppingId,
  })),
};

interface LiveBrownieCustomizerProps {
  initialStyles: BrownieStyle[];
  initialFlavours: CustomizationFlavour[];
  initialToppings: CustomizationTopping[];
  initialWeights: WeightOption[];
  initialAddOns: AddOnOption[];
  initialOccasions: OccasionOption[];
}

export const LiveBrownieCustomizer: React.FC<LiveBrownieCustomizerProps> = ({
  initialStyles,
  initialFlavours,
  initialToppings,
  initialWeights,
  initialAddOns,
  initialOccasions,
}) => {
  // 1. Single Canonical Customization State
  const [customization, setCustomization] = useState<CanonicalCustomization>(DEFAULT_CUSTOMIZATION);

  // Level 2 AI Render State
  const [isGeneratingRealistic, setIsGeneratingRealistic] = useState<boolean>(false);
  const [hasGeneratedRealisticOnce, setHasGeneratedRealisticOnce] = useState<boolean>(false);
  const [aiPreviewUrl, setAiPreviewUrl] = useState<string | null>(null);

  // UI Filter for Topping Pills
  const [toppingFilter, setToppingFilter] = useState<"all" | "nuts" | "crunch" | "spread">("all");

  // Active box compartment index being edited (0 to 5)
  const [activeBoxPieceIndex, setActiveBoxPieceIndex] = useState<number>(0);

  // 2. Hydration from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed) {
          setCustomization({
            style: parsed.style || parsed.styleId || DEFAULT_CUSTOMIZATION.style,
            shape: parsed.shape || parsed.shapeLetter || parsed.shapeNumber || DEFAULT_CUSTOMIZATION.shape,
            flavour: parsed.flavour || parsed.flavourId || DEFAULT_CUSTOMIZATION.flavour,
            customFlavourText: parsed.customFlavourText || "",
            size: parsed.size || parsed.weightId || DEFAULT_CUSTOMIZATION.size,
            toppings: Array.isArray(parsed.toppings)
              ? parsed.toppings
              : Array.isArray(parsed.selectedToppings)
              ? parsed.selectedToppings
              : [],
            drizzle: parsed.drizzle || parsed.selectedDrizzle || DEFAULT_CUSTOMIZATION.drizzle,
            decorations: Array.isArray(parsed.decorations)
              ? parsed.decorations
              : Array.isArray(parsed.selectedDecorations)
              ? parsed.selectedDecorations
              : [],
            theme: parsed.theme || parsed.occasion || DEFAULT_CUSTOMIZATION.theme,
            text: parsed.text || parsed.personalisationText || "",
            eggless: Boolean(typeof parsed.eggless === "boolean" ? parsed.eggless : parsed.isEggless),
            extras: Array.isArray(parsed.extras)
              ? parsed.extras
              : Array.isArray(parsed.selectedExtras)
              ? parsed.selectedExtras
              : [],
            preferredDate: parsed.preferredDate || "",
            specialInstructions: parsed.specialInstructions || "",
            boxConfiguration: Array.isArray(parsed.boxConfiguration) && parsed.boxConfiguration.length === 6
              ? parsed.boxConfiguration
              : DEFAULT_BOX_TOPPINGS.map((toppingId, pieceIndex) => ({ pieceIndex, toppingId })),
          });
        }
      }
    } catch {
      // Safe ignore
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customization));
    } catch {
      // Safe ignore
    }
  }, [customization]);

  // Derived Objects
  const currentStyle = initialStyles.find((s) => s.id === customization.style) || initialStyles[0];
  const currentFlavour = initialFlavours.find((f) => f.id === customization.flavour) || initialFlavours[0];
  const currentWeight = initialWeights.find((w) => w.id === customization.size) || initialWeights[1] || initialWeights[0];
  const currentOccasion = initialOccasions.find((o) => o.id === customization.theme) || initialOccasions[0];

  // Available Weights for Style
  const availableWeights = useMemo(() => {
    if (!currentStyle?.supportedWeights || currentStyle.supportedWeights.length === 0) {
      return initialWeights;
    }
    return initialWeights.filter((w) => currentStyle.supportedWeights.includes(w.id));
  }, [currentStyle, initialWeights]);

  // Topping Categories Filter
  const gourmetToppings = useMemo(() => {
    return initialToppings.filter(
      (t) => t.category === "nuts" || t.category === "crunch" || t.category === "spread"
    );
  }, [initialToppings]);

  const filteredToppings = useMemo(() => {
    if (toppingFilter === "all") return gourmetToppings;
    return gourmetToppings.filter((t) => t.category === toppingFilter);
  }, [gourmetToppings, toppingFilter]);

  const decorationItems = useMemo(() => {
    return initialToppings.filter((t) => t.category === "decoration");
  }, [initialToppings]);

  // Clear AI preview whenever a new option is chosen so Level 1 immediately displays
  const updateCustomization = (updater: (prev: CanonicalCustomization) => CanonicalCustomization) => {
    setCustomization((prev) => {
      const next = updater(prev);
      setAiPreviewUrl(null);
      return next;
    });
  };

  // 3. Central Composition Engine (Immediate Level 1 Reactive Preview)
  const composition = useMemo(() => {
    return resolveBrownieComposition(customization, {
      styles: initialStyles,
      flavours: initialFlavours,
      toppings: initialToppings,
    });
  }, [customization, initialStyles, initialFlavours, initialToppings]);

  // 4. Central Price Calculator (Immediate Synchronous Live Pricing)
  const priceResult = useMemo(() => {
    return calculateBrowniePrice({
      styleId: customization.style,
      flavourId: customization.flavour,
      weightId: customization.size,
      selectedToppingIds: customization.toppings,
      selectedDrizzleId: customization.drizzle,
      selectedDecorationIds: customization.decorations,
      selectedExtraIds: customization.extras,
      toppingsList: initialToppings,
      addOnsList: initialAddOns,
    });
  }, [customization, initialToppings, initialAddOns]);

  const resolvedPreviewImageUrl = aiPreviewUrl || composition.baseImageUrl;

  // 5. Level 2 AI Photorealistic Preview Generation
  const handleRequestRealisticPreview = async () => {
    setIsGeneratingRealistic(true);
    trackClientEvent("customizer_preview_requested", {
      metadata: {
        styleId: customization.style,
        flavourId: customization.flavour,
        toppings: customization.toppings,
      },
    });

    try {
      const res = await fetch("/api/customize/generate-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          styleId: customization.style,
          flavourId: customization.flavour,
          customFlavourText: customization.customFlavourText,
          weightId: customization.size,
          size: customization.size,
          selectedToppings: customization.toppings,
          toppings: customization.toppings,
          selectedDrizzle: customization.drizzle,
          drizzle: customization.drizzle,
          selectedDecorations: customization.decorations,
          decorations: customization.decorations,
          personalisationText: customization.text,
          isEggless: customization.eggless,
          theme: customization.theme,
          occasion: customization.theme,
          selectedExtras: customization.extras,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const url = data.previewImageUrl || data.previewUrl;
        if (url) {
          setAiPreviewUrl(url);
          setHasGeneratedRealisticOnce(true);
        }
      }
    } catch (err) {
      console.warn("AI preview request failed, keeping live composite preview:", err);
    } finally {
      setIsGeneratingRealistic(false);
      setHasGeneratedRealisticOnce(true);
    }
  };

  // Reset Builder
  const handleReset = () => {
    if (window.confirm("Start fresh? This will reset all selected options.")) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      setCustomization(DEFAULT_CUSTOMIZATION);
      setAiPreviewUrl(null);
      setHasGeneratedRealisticOnce(false);
      setActiveBoxPieceIndex(0);
    }
  };

  // Structured Custom Brownie Enquiry for WhatsApp
  const displayFlavour = currentFlavour?.isCustom
    ? customization.customFlavourText || "Bespoke Custom Flavour"
    : currentFlavour?.name || "Classic Fudge";

  const enquiryToppings = useMemo(() => {
    if (composition.isBoxStyle && composition.boxPieces && composition.boxPieces.length > 0) {
      return composition.boxPieces.map(
        (p) => `Piece ${p.pieceIndex + 1}: ${p.toppingName || "Gourmet Brownie"}`
      );
    }
    return customization.toppings.map((id) => initialToppings.find((t) => t.id === id)?.name || id);
  }, [composition.isBoxStyle, composition.boxPieces, customization.toppings, initialToppings]);

  const customBrownieEnquiry: CustomBrownieEnquiry = {
    style: currentStyle?.name || "Classic Brownie",
    shape: composition.shapeDescription,
    flavour: displayFlavour,
    customFlavour: currentFlavour?.isCustom ? customization.customFlavourText : undefined,
    toppings: enquiryToppings,
    decorations: customization.decorations.map((id) => initialToppings.find((t) => t.id === id)?.name || id),
    weight: currentWeight?.label || "500g",
    size: currentWeight?.label || "500g",
    eggless: customization.eggless,
    text: customization.text || undefined,
    theme: currentOccasion?.name || customization.theme,
    occasion: currentOccasion?.name || customization.theme,
    preferredDate: customization.preferredDate || undefined,
    specialInstructions: customization.specialInstructions || undefined,
    previewImage: resolvedPreviewImageUrl,
  };

  const handleSendWhatsApp = () => {
    trackClientEvent("customizer_whatsapp_clicked", {
      metadata: { styleId: customization.style, flavourId: customization.flavour, price: priceResult.totalPrice },
    });
    const url = generateWhatsAppLink({ customBrownieEnquiry });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      {/* Top Header Controls — No Offer Banner */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-900">
            Interactive Brownie Customization Studio
          </span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs text-cocoa-700/70 hover:text-cocoa-950 font-medium cursor-pointer transition-colors p-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Selections</span>
        </button>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN: Large Live Preview (Sticky on desktop) */}
        <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-6">
          <LiveBrowniePreview
            composition={{ ...composition, baseImageUrl: resolvedPreviewImageUrl }}
            priceFormatted={priceResult.formatted}
            isEnquiryOnly={priceResult.isEnquiryOnly}
            isGeneratingRealistic={isGeneratingRealistic}
            hasGeneratedRealisticOnce={hasGeneratedRealisticOnce}
            onRequestRealisticPreview={handleRequestRealisticPreview}
            onSendWhatsApp={handleSendWhatsApp}
          />

          {/* Quick Bakery Guarantee Card */}
          <div className="hidden lg:block bg-cream-50/90 rounded-2xl p-4 border border-cocoa-900/10 shadow-soft space-y-2 text-xs text-cocoa-800/80">
            <div className="flex items-center gap-2 text-cocoa-950 font-medium">
              <ShieldCheck className="w-4 h-4 text-cocoa-700 shrink-0" />
              <span>Direct Kitchen WhatsApp Verification</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Every customized brownie is baked fresh in small batches using pure couverture chocolate. Final price and baking slot will be verified with you directly on WhatsApp.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Customization Controls (Everything on ONE page) */}
        <div className="lg:col-span-7 space-y-8">
          {/* SECTION 1: STYLE */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-3">
              <Layers className="w-4 h-4 text-cocoa-700" />
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                1. Brownie Style
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {initialStyles.map((style) => {
                const isSelected = style.id === customization.style;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => {
                      updateCustomization((prev) => {
                        let newSize = prev.size;
                        if (style.supportedWeights && style.supportedWeights.length > 0) {
                          if (!style.supportedWeights.includes(prev.size)) {
                            newSize = style.supportedWeights[0];
                          }
                        }
                        const isBox = style.id === "brownie-box" || style.id.includes("box");
                        let newToppings = prev.toppings;
                        if (isBox && (!prev.toppings || prev.toppings.length === 0)) {
                          newToppings = Array.from(new Set(DEFAULT_BOX_TOPPINGS));
                        }
                        return {
                          ...prev,
                          style: style.id,
                          size: newSize,
                          toppings: newToppings,
                        };
                      });
                    }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-2 bg-[#2d1810]">
                      <Image
                        src={style.image}
                        alt={style.name}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cocoa-950 text-cream-50 flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif text-xs font-bold text-cocoa-950 leading-tight">{style.name}</h4>
                      <p className="text-[10px] text-cocoa-700/80 mt-0.5 line-clamp-1">{style.tagline}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 2A: 6-PIECE BOX ASSORTMENT (Visible when Brownie Box style is active) */}
          {composition.isBoxStyle && (
            <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-5 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cocoa-900/10 pb-3">
                <div className="flex items-center gap-2">
                  <Box className="w-4 h-4 text-cocoa-700 shrink-0" />
                  <div>
                    <h3 className="font-serif text-base font-semibold text-cocoa-950">
                      2. Box Assortment (6 Individual Pieces)
                    </h3>
                    <p className="text-[11px] text-cocoa-700/80">
                      Customize different toppings for each brownie in your gift box
                    </p>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => {
                      const chefToppings = ["oreo-crumbs", "biscoff-crumbs", "pistachios", "hazelnuts", "choc-chips", "strawberries"];
                      updateCustomization((prev) => ({
                        ...prev,
                        boxConfiguration: chefToppings.map((topId, idx) => ({ pieceIndex: idx, toppingId: topId })),
                        toppings: Array.from(new Set(chefToppings)),
                      }));
                    }}
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cream-100 hover:bg-cream-200 text-cocoa-900 border border-cocoa-900/10 whitespace-nowrap cursor-pointer transition-all"
                    title="Oreo, Biscoff, Pistachio, Hazelnut, Choco Chips, Strawberry"
                  >
                    Chef&apos;s Signature
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nutsToppings = ["pistachios", "hazelnuts", "almonds", "walnuts", "pistachios", "hazelnuts"];
                      updateCustomization((prev) => ({
                        ...prev,
                        boxConfiguration: nutsToppings.map((topId, idx) => ({ pieceIndex: idx, toppingId: topId })),
                        toppings: Array.from(new Set(nutsToppings)),
                      }));
                    }}
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cream-100 hover:bg-cream-200 text-cocoa-900 border border-cocoa-900/10 whitespace-nowrap cursor-pointer transition-all"
                  >
                    Roasted Nuts
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const chocoToppings = ["choc-chips", "oreo-crumbs", "choc-chips", "oreo-crumbs", "hazelnuts", "choc-chips"];
                      updateCustomization((prev) => ({
                        ...prev,
                        boxConfiguration: chocoToppings.map((topId, idx) => ({ pieceIndex: idx, toppingId: topId })),
                        toppings: Array.from(new Set(chocoToppings)),
                      }));
                    }}
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cream-100 hover:bg-cream-200 text-cocoa-900 border border-cocoa-900/10 whitespace-nowrap cursor-pointer transition-all"
                  >
                    Choco &amp; Cookie
                  </button>
                </div>
              </div>

              {/* 6 Compartment Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[0, 1, 2, 3, 4, 5].map((idx) => {
                  const piece = composition.boxPieces?.find((p) => p.pieceIndex === idx);
                  const isSelected = activeBoxPieceIndex === idx;
                  const currentToppingId = piece?.toppingId || DEFAULT_BOX_TOPPINGS[idx];
                  const currentTopping = initialToppings.find((t) => t.id === currentToppingId);

                  return (
                    <button
                      key={`compartment-${idx}`}
                      type="button"
                      onClick={() => setActiveBoxPieceIndex(idx)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        isSelected
                          ? "bg-cream-100 border-cocoa-900 shadow-soft ring-2 ring-cocoa-900/30 scale-[1.02]"
                          : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-cocoa-700/80">
                          Piece {idx + 1}
                        </span>
                        {isSelected ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cocoa-950 text-cream-50">
                            Editing
                          </span>
                        ) : (
                          <span className="text-[9px] text-cocoa-600/70 font-medium">
                            Tap to edit
                          </span>
                        )}
                      </div>

                      <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-2 bg-[#2d1810]">
                        {currentTopping?.image ? (
                          <Image
                            src={currentTopping.image}
                            alt={currentTopping.name}
                            fill
                            sizes="140px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-cream-100/60">
                            Fudge Brownie
                          </div>
                        )}
                      </div>

                      <div>
                        <h4 className="font-serif text-xs font-bold text-cocoa-950 leading-tight truncate">
                          {currentTopping?.name || "Fudge Brownie"}
                        </h4>
                        <span className="text-[9px] text-cocoa-700/70 block mt-0.5">
                          {piece?.toppingName ? "Custom topping" : "Signature finish"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Topping Palette for Selected Piece */}
              <div className="pt-2 border-t border-cocoa-900/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-cocoa-950">
                    Select Topping for Piece {activeBoxPieceIndex + 1}:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const activePiece = composition.boxPieces?.find((p) => p.pieceIndex === activeBoxPieceIndex);
                      const currentTopId = activePiece?.toppingId || DEFAULT_BOX_TOPPINGS[activeBoxPieceIndex];
                      updateCustomization((prev) => ({
                        ...prev,
                        boxConfiguration: [0, 1, 2, 3, 4, 5].map((idx) => ({
                          pieceIndex: idx,
                          toppingId: currentTopId,
                        })),
                        toppings: [currentTopId],
                      }));
                    }}
                    className="text-[11px] text-amber-800 hover:text-amber-900 font-semibold cursor-pointer underline"
                  >
                    Apply this topping to all 6 pieces
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {gourmetToppings.map((top) => {
                    const activePiece = composition.boxPieces?.find((p) => p.pieceIndex === activeBoxPieceIndex);
                    const isPieceTopping = (activePiece?.toppingId || DEFAULT_BOX_TOPPINGS[activeBoxPieceIndex]) === top.id;

                    return (
                      <button
                        key={`piece-opt-${top.id}`}
                        type="button"
                        onClick={() => {
                          updateCustomization((prev) => {
                            const existing: BoxPieceConfig[] =
                              prev.boxConfiguration && prev.boxConfiguration.length === 6
                                ? prev.boxConfiguration
                                : DEFAULT_BOX_TOPPINGS.map((tid, i) => ({ pieceIndex: i, toppingId: tid }));
                            const nextBox = existing.map((p) =>
                              p.pieceIndex === activeBoxPieceIndex ? { ...p, toppingId: top.id } : p
                            );
                            const uniqueTops = Array.from(new Set(nextBox.map((p) => p.toppingId).filter(Boolean) as string[]));
                            return {
                              ...prev,
                              boxConfiguration: nextBox,
                              toppings: uniqueTops,
                            };
                          });
                        }}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                          isPieceTopping
                            ? "bg-cream-100 border-cocoa-900 ring-1 ring-cocoa-900 shadow-xs"
                            : "bg-cream-50/80 border-cocoa-900/10 hover:border-cocoa-900/30"
                        }`}
                      >
                        <div className="relative w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-[#2d1810]">
                          <Image
                            src={top.image}
                            alt={top.name}
                            fill
                            sizes="32px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-[11px] font-bold text-cocoa-950 truncate leading-tight">
                            {top.name}
                          </p>
                          {isPieceTopping && (
                            <span className="text-[9px] font-bold text-emerald-700 block">
                              Selected
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 2B: SHAPE (Visible for Letter or Number Brownies) */}
          {currentStyle?.supportsLetters && (
            <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4 animate-in fade-in duration-300">
              <div className="border-b border-cocoa-900/10 pb-3">
                <h3 className="font-serif text-base font-semibold text-cocoa-950">
                  2. Choose Letter Monogram
                </h3>
                <p className="text-[11px] text-cocoa-700/80">Carved custom alphabet letter brownie</p>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-cream-100/40 rounded-2xl border border-cocoa-900/5">
                {ALPHABET.map((char) => {
                  const isSelected = customization.shape === char;
                  return (
                    <button
                      key={char}
                      type="button"
                      onClick={() => updateCustomization((prev) => ({ ...prev, shape: char }))}
                      className={`w-9 h-9 rounded-xl font-serif text-sm font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? "bg-cocoa-950 text-cream-50 shadow-soft scale-105"
                          : "bg-cream-50 text-cocoa-900 hover:bg-cream-200 border border-cocoa-900/10"
                      }`}
                    >
                      {char}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {currentStyle?.supportsNumbers && (
            <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4 animate-in fade-in duration-300">
              <div className="border-b border-cocoa-900/10 pb-3">
                <h3 className="font-serif text-base font-semibold text-cocoa-950">
                  2. Choose Milestone Number
                </h3>
                <p className="text-[11px] text-cocoa-700/80">Carved anniversary or birthday milestone number brownie</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {MILESTONE_NUMBERS.map((num) => {
                  const isSelected = customization.shape === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => updateCustomization((prev) => ({ ...prev, shape: num }))}
                      className={`px-3.5 py-1.5 rounded-xl font-serif text-sm font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? "bg-cocoa-950 text-cream-50 shadow-soft scale-105"
                          : "bg-cream-50 text-cocoa-900 hover:bg-cream-200 border border-cocoa-900/10"
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* SECTION 3: SIGNATURE FLAVOUR */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                3. Signature Couverture Flavour
              </h3>
              <p className="text-[11px] text-cocoa-700/80">Every flavour immediately updates the preview</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {initialFlavours.map((flavour) => {
                const isSelected = flavour.id === customization.flavour;
                return (
                  <button
                    key={flavour.id}
                    type="button"
                    onClick={() => updateCustomization((prev) => ({ ...prev, flavour: flavour.id }))}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    {flavour.image && (
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-2 bg-[#2d1810]">
                        <Image
                          src={flavour.image}
                          alt={flavour.name}
                          fill
                          sizes="200px"
                          className="object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cocoa-950 text-cream-50 flex items-center justify-center shadow-xs">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-serif text-xs font-bold text-cocoa-950 leading-tight">{flavour.name}</h4>
                        {!flavour.image && isSelected && <Check className="w-3.5 h-3.5 text-cocoa-900 ml-1 shrink-0" />}
                      </div>
                      {flavour.tastingNotes && flavour.tastingNotes.length > 0 && (
                        <p className="text-[10px] text-cocoa-700/80 mt-1 line-clamp-1">
                          {flavour.tastingNotes.join(" • ")}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {currentFlavour?.isCustom && (
              <div className="pt-2 animate-in fade-in">
                <label className="text-xs font-semibold text-cocoa-950 block mb-1">
                  Describe Your Bespoke Flavour:
                </label>
                <input
                  type="text"
                  value={customization.customFlavourText || ""}
                  onChange={(e) => updateCustomization((prev) => ({ ...prev, customFlavourText: e.target.value }))}
                  placeholder="e.g. Raspberry ganache swirl with Madagascar vanilla..."
                  className="w-full px-4 py-2.5 rounded-xl border border-cocoa-900/15 bg-white text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-900"
                />
              </div>
            )}
          </section>

          {/* SECTION 4: SIZE & PORTION */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                4. Portion &amp; Size
              </h3>
              <span className="text-xs font-medium text-cocoa-700/80">
                Base price updates instantly
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {availableWeights.map((w) => {
                const isSelected = w.id === customization.size;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => updateCustomization((prev) => ({ ...prev, size: w.id }))}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm font-bold text-cocoa-950">{w.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-cocoa-900" />}
                    </div>
                    {w.description && (
                      <p className="text-[10px] text-cocoa-700/80 mt-0.5">{w.description}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 5: PERSONALISATION & LETTERING */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                5. Personalisation &amp; Dietary
              </h3>
              <button
                type="button"
                onClick={() => updateCustomization((prev) => ({ ...prev, eggless: !prev.eggless }))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  customization.eggless
                    ? "bg-sage-100 text-sage-900 border border-sage-400"
                    : "bg-cream-100 text-cocoa-800 border border-cocoa-900/10 hover:bg-cream-200"
                }`}
              >
                <span>{customization.eggless ? "✓ 100% Eggless" : "🌿 Make Eggless"}</span>
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-cocoa-950 block">
                Text on Brownie (Hand-Piped Bakery Inscription):
              </label>
              <input
                type="text"
                value={customization.text}
                onChange={(e) => updateCustomization((prev) => ({ ...prev, text: e.target.value }))}
                placeholder="e.g. HAPPY BIRTHDAY, WITH LOVE, CONGRATS..."
                maxLength={30}
                className="w-full px-4 py-2.5 rounded-xl border border-cocoa-900/15 bg-white text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-900"
              />
              <p className="text-[10px] text-cocoa-700/70">
                Piped in royal icing or placed on an edible chocolate plaque. Appears live on the brownie preview.
              </p>
            </div>
          </section>

          {/* SECTION 6: GOURMET TOPPINGS */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cocoa-900/10 pb-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-cocoa-950">
                  6. Gourmet Toppings
                </h3>
                <p className="text-[11px] text-cocoa-700/80">
                  {composition.isBoxStyle
                    ? "Choose toppings distributed across your box pieces"
                    : "Select one or more toppings — natural scattered morsels appear on the brownie"}
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                {[
                  { id: "all", label: "All" },
                  { id: "nuts", label: "Nuts" },
                  { id: "crunch", label: "Crunch" },
                  { id: "spread", label: "Spreads" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setToppingFilter(tab.id as typeof toppingFilter)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      toppingFilter === tab.id
                        ? "bg-cocoa-950 text-cream-50 shadow-xs"
                        : "bg-cream-100 text-cocoa-800 hover:bg-cream-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {filteredToppings.map((top) => {
                const isSelected = customization.toppings.includes(top.id);
                return (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() =>
                      updateCustomization((prev) => {
                        const exists = prev.toppings.includes(top.id);
                        const nextToppings = exists
                          ? prev.toppings.filter((id) => id !== top.id)
                          : [...prev.toppings, top.id];

                        let nextBox = prev.boxConfiguration;
                        if (prev.style === "brownie-box" || prev.style.includes("box")) {
                          if (nextToppings.length > 0) {
                            nextBox = [0, 1, 2, 3, 4, 5].map((idx) => ({
                              pieceIndex: idx,
                              toppingId: nextToppings[idx % nextToppings.length],
                            }));
                          }
                        }

                        return {
                          ...prev,
                          toppings: nextToppings,
                          boxConfiguration: nextBox,
                        };
                      })
                    }
                    className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2 bg-[#2d1810]">
                      <Image
                        src={top.image}
                        alt={top.name}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cocoa-950 text-cream-50 flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif text-[11px] font-bold text-cocoa-950 leading-tight">{top.name}</h4>
                      {typeof top.priceAdjustment === "number" && top.priceAdjustment > 0 && (
                        <span className="text-[10px] font-bold text-amber-800 block mt-0.5">
                          +₹{top.priceAdjustment}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 7: ARTISANAL DRIZZLE */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                7. Artisanal Drizzle
              </h3>
              <p className="text-[11px] text-cocoa-700/80">Silky ribbons of warm ganache or caramel laced across the top</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DRIZZLE_OPTIONS.map((opt) => {
                const isSelected = customization.drizzle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateCustomization((prev) => ({ ...prev, drizzle: opt.id }))}
                    className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2 bg-[#2d1810]">
                      <Image
                        src={opt.image}
                        alt={opt.name}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cocoa-950 text-cream-50 flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif text-[11px] font-bold text-cocoa-950 leading-tight">{opt.name}</h4>
                      <span className="text-[10px] text-cocoa-700/70 block mt-0.5">{opt.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 8: CELEBRATION DECORATIONS */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                8. Celebration Decorations
              </h3>
              <p className="text-[11px] text-cocoa-700/80">Hand-cut chocolate bark shards and festive finishing flourishes</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {decorationItems.map((dec) => {
                const isSelected = customization.decorations.includes(dec.id);
                return (
                  <button
                    key={dec.id}
                    type="button"
                    onClick={() =>
                      updateCustomization((prev) => {
                        const exists = prev.decorations.includes(dec.id);
                        return {
                          ...prev,
                          decorations: exists
                            ? prev.decorations.filter((id) => id !== dec.id)
                            : [...prev.decorations, dec.id],
                        };
                      })
                    }
                    className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#2d1810]">
                      <Image
                        src={dec.image}
                        alt={dec.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-serif text-xs font-bold text-cocoa-950 leading-tight">{dec.name}</h4>
                        {isSelected && <Check className="w-3.5 h-3.5 text-cocoa-900 shrink-0" />}
                      </div>
                      {typeof dec.priceAdjustment === "number" && dec.priceAdjustment > 0 && (
                        <span className="text-[10px] font-bold text-amber-800 block mt-0.5">
                          +₹{dec.priceAdjustment}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 9: THEME & OCCASION */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                9. Celebration Occasion
              </h3>
              <p className="text-[11px] text-cocoa-700/80">Sets packaging theme styling and ribbon accent</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {initialOccasions.map((occ) => {
                const isSelected = customization.theme === occ.id || customization.theme === occ.name;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => updateCustomization((prev) => ({ ...prev, theme: occ.id }))}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cocoa-950 text-cream-50 shadow-soft"
                        : "bg-cream-100/80 hover:bg-cream-200/70 text-cocoa-900 border border-cocoa-900/10"
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: occ.themeColor || "#e07a5f" }} />
                    <span>{occ.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 10: EXTRAS & INSTRUCTIONS */}
          <section className="bg-cream-50/80 rounded-3xl p-6 border border-cocoa-900/10 shadow-soft space-y-4">
            <div className="border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                10. Add-ons &amp; Delivery Date
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {initialAddOns.map((extra) => {
                const isSelected = customization.extras.includes(extra.id);
                return (
                  <button
                    key={extra.id}
                    type="button"
                    onClick={() =>
                      updateCustomization((prev) => {
                        const exists = prev.extras.includes(extra.id);
                        return {
                          ...prev,
                          extras: exists
                            ? prev.extras.filter((id) => id !== extra.id)
                            : [...prev.extras, extra.id],
                        };
                      })
                    }
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cream-100 border-cocoa-900 shadow-soft ring-1 ring-cocoa-900"
                        : "bg-cream-50/90 border-cocoa-900/10 hover:border-cocoa-900/30 hover:bg-cream-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-xs font-bold text-cocoa-950">{extra.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-cocoa-900" />}
                    </div>
                    {typeof extra.priceAdjustment === "number" && extra.priceAdjustment > 0 && (
                      <span className="text-[10px] font-bold text-amber-800 block mt-0.5">
                        +₹{extra.priceAdjustment}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-cocoa-950 block mb-1">
                  Preferred Delivery / Pickup Date:
                </label>
                <input
                  type="date"
                  value={customization.preferredDate || ""}
                  onChange={(e) => updateCustomization((prev) => ({ ...prev, preferredDate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cocoa-900/15 bg-white text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-900"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-cocoa-950 block mb-1">
                  Special Notes for Chef:
                </label>
                <input
                  type="text"
                  value={customization.specialInstructions || ""}
                  onChange={(e) => updateCustomization((prev) => ({ ...prev, specialInstructions: e.target.value }))}
                  placeholder="e.g. Please pack candles separately..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cocoa-900/15 bg-white text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-900"
                />
              </div>
            </div>
          </section>

          {/* SECTION 11: LIVE SUMMARY & FINAL ACTION */}
          <section className="bg-cream-100/90 rounded-3xl p-6 sm:p-8 border border-cocoa-900/15 shadow-soft space-y-6">
            <div className="flex items-baseline justify-between border-b border-cocoa-900/12 pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-cocoa-950">
                  Your Brownie Summary
                </h3>
                <span className="text-[11px] text-cocoa-700/80">
                  Live bespoke configuration
                </span>
              </div>
              <div className="text-right">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-cocoa-700/80 block">
                  Estimated Total
                </span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-cocoa-950 tracking-tight">
                  {priceResult.formatted}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs text-cocoa-900">
              <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                <span className="text-cocoa-700/80">Style:</span>
                <span className="font-semibold text-cocoa-950">{currentStyle?.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                <span className="text-cocoa-700/80">Shape:</span>
                <span className="font-semibold text-cocoa-950">{composition.shapeDescription}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                <span className="text-cocoa-700/80">Flavour:</span>
                <span className="font-semibold text-cocoa-950">{displayFlavour}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                <span className="text-cocoa-700/80">Portion / Weight:</span>
                <span className="font-semibold text-cocoa-950">{currentWeight?.label}</span>
              </div>
              {composition.isBoxStyle && composition.boxPieces ? (
                <div className="py-1 border-b border-cocoa-900/5 sm:col-span-2 space-y-1">
                  <span className="text-cocoa-700/80 block">Box Assortment (6 Pieces):</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 pt-1">
                    {composition.boxPieces.map((p) => (
                      <span key={`sum-piece-${p.pieceIndex}`} className="text-[11px] font-medium text-cocoa-900 bg-cream-50/80 px-2 py-1 rounded-lg border border-cocoa-900/5 truncate">
                        P{p.pieceIndex + 1}: {p.toppingName || "Gourmet"}
                      </span>
                    ))}
                  </div>
                </div>
              ) : customization.toppings.length > 0 ? (
                <div className="flex justify-between py-1 border-b border-cocoa-900/5 sm:col-span-2">
                  <span className="text-cocoa-700/80">Toppings:</span>
                  <span className="font-semibold text-cocoa-950 text-right">
                    {customization.toppings.map((id) => initialToppings.find((t) => t.id === id)?.name || id).join(", ")}
                  </span>
                </div>
              ) : null}
              {customization.drizzle !== "none" && !composition.isBoxStyle && (
                <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                  <span className="text-cocoa-700/80">Drizzle:</span>
                  <span className="font-semibold text-cocoa-950">
                    {DRIZZLE_OPTIONS.find((d) => d.id === customization.drizzle)?.name}
                  </span>
                </div>
              )}
              {customization.decorations.length > 0 && (
                <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                  <span className="text-cocoa-700/80">Decorations:</span>
                  <span className="font-semibold text-cocoa-950">
                    {customization.decorations.map((id) => initialToppings.find((t) => t.id === id)?.name || id).join(", ")}
                  </span>
                </div>
              )}
              {customization.text && (
                <div className="flex justify-between py-1 border-b border-cocoa-900/5 sm:col-span-2">
                  <span className="text-cocoa-700/80">Inscription:</span>
                  <span className="font-serif italic font-bold text-cocoa-950">&ldquo;{customization.text}&rdquo;</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                <span className="text-cocoa-700/80">Dietary:</span>
                <span className={`font-semibold ${customization.eggless ? "text-sage-800" : "text-cocoa-950"}`}>
                  {customization.eggless ? "🌿 100% Eggless" : "Standard Couverture"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cocoa-900/5">
                <span className="text-cocoa-700/80">Occasion Theme:</span>
                <span className="font-semibold text-cocoa-950">{currentOccasion?.name}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleRequestRealisticPreview}
                disabled={isGeneratingRealistic}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl text-xs sm:text-sm font-bold bg-cocoa-950 text-cream-50 hover:bg-cocoa-800 active:scale-[0.99] transition-all shadow-boutique cursor-pointer disabled:opacity-50"
              >
                {isGeneratingRealistic ? (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                    <span>Rendering AI Preview...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-amber-300" />
                    <span>Create Realistic Preview</span>
                  </>
                )}
              </button>

              <WhatsAppButton
                customBrownieEnquiry={customBrownieEnquiry}
                size="lg"
                className="flex-1 justify-center text-xs sm:text-sm py-4 shadow-elevated"
              >
                Enquire on WhatsApp &rarr;
              </WhatsAppButton>
            </div>
          </section>
        </div>
      </div>

      {/* Mobile Floating Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-cream-50/95 backdrop-blur-md border-t border-cocoa-900/15 p-3.5 px-5 lg:hidden shadow-[0_-4px_24px_rgba(0,0,0,0.1)]">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-cocoa-700/80 block">
              Estimated Total
            </span>
            <span className="font-serif text-xl sm:text-2xl font-bold text-cocoa-950 tracking-tight truncate block">
              {priceResult.formatted}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <WhatsAppButton
              customBrownieEnquiry={customBrownieEnquiry}
              size="md"
              className="py-2.5 px-5 text-xs font-bold shadow-soft whitespace-nowrap"
            >
              Enquire &rarr;
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveBrownieCustomizer;
