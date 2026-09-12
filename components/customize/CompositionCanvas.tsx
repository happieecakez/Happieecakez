"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Loader2, Wand2, Sparkles } from "lucide-react";
import { CompositionResult } from "@/lib/customizer/compositionEngine";

interface CompositionCanvasProps {
  composition: CompositionResult;
  isGeneratingRealistic?: boolean;
  onRequestRealisticPreview?: () => void;
  className?: string;
}

export const CompositionCanvas: React.FC<CompositionCanvasProps> = ({
  composition,
  isGeneratingRealistic = false,
  onRequestRealisticPreview,
  className = "",
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className={`relative aspect-square w-full rounded-3xl overflow-hidden bg-[#1b0d07] border border-cocoa-900/15 shadow-boutique select-none ${className}`}>
      {/* 1. Base Baked Brownie Photograph (Reacts to Style, Shape, and Flavour) */}
      <Image
        key={composition.baseImageUrl}
        src={composition.baseImageUrl}
        alt={composition.altText}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 650px"
        className={`object-cover transition-all duration-300 ${
          imageLoaded && !isGeneratingRealistic ? "opacity-100 scale-100" : "opacity-90 scale-[1.01]"
        }`}
        onLoad={() => setImageLoaded(true)}
      />

      {/* 2. Soft Ambient Bakery Lighting & Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/40 via-transparent to-cocoa-950/10 pointer-events-none" />

      {/* 3A. Brownie Box Assortment: Individual Piece Toppings in Box Compartments */}
      {composition.isBoxStyle && composition.boxPieces && (
        <div className="absolute inset-0 pointer-events-none">
          {composition.boxPieces.map((piece) => (
            <div
              key={`box-piece-${piece.pieceIndex}`}
              className="absolute transition-all duration-300 animate-in fade-in"
              style={{
                left: `${piece.x}%`,
                top: `${piece.y}%`,
                width: `${piece.width}%`,
                height: `${piece.height}%`,
                transform: `translate(-50%, -50%) rotate(${piece.rotation}deg) scale(${piece.perspectiveScale})`,
                filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.7))",
                borderRadius: "18%",
                overflow: "hidden",
                zIndex: 12,
              }}
              title={`Piece ${piece.pieceIndex + 1}: ${piece.toppingName || "Gourmet Brownie"}`}
            >
              {piece.toppingImageUrl && (
                <div
                  className="w-full h-full relative overflow-hidden"
                  style={{
                    maskImage: "radial-gradient(circle at center, black 60%, transparent 98%)",
                    WebkitMaskImage: "radial-gradient(circle at center, black 60%, transparent 98%)",
                  }}
                >
                  <Image
                    src={piece.toppingImageUrl}
                    alt={piece.toppingName || "Piece Topping"}
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 3B. Physical Topping Scatter Layers (For Classic, Slab, Letter, Number, etc.) */}
      {!composition.isBoxStyle && composition.toppingLayers && composition.toppingLayers.length > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {composition.toppingLayers.map((layer) => (
            <div
              key={layer.id}
              className="absolute inset-0 transition-opacity duration-300 animate-in fade-in"
              style={{ zIndex: layer.zIndex || 10 }}
            >
              {layer.scatterClusters?.map((cluster, i) => (
                <div
                  key={`${layer.id}-cluster-${i}`}
                  className="absolute overflow-hidden"
                  style={{
                    left: `${cluster.x}%`,
                    top: `${cluster.y}%`,
                    width: `${cluster.width}%`,
                    height: `${cluster.height}%`,
                    transform: `translate(-50%, -50%) rotate(${cluster.rotation}deg) scale(${cluster.scale})`,
                    opacity: cluster.opacity,
                    filter: "drop-shadow(2px 3px 4px rgba(0,0,0,0.65))",
                    maskImage: "radial-gradient(circle at center, black 48%, transparent 92%)",
                    WebkitMaskImage: "radial-gradient(circle at center, black 48%, transparent 92%)",
                    borderRadius: "38% 62% 60% 40% / 42% 48% 52% 58%",
                  }}
                >
                  <Image
                    src={layer.imageUrl}
                    alt={layer.name}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* 4. Artisanal Photographic Drizzle Layer (70% Dark Ganache, Salted Caramel, White Chocolate, Nutella) */}
      {!composition.isBoxStyle && composition.drizzleImageUrl && (
        <>
          <svg className="absolute w-0 h-0" aria-hidden="true">
            <defs>
              <mask id="drizzle-ribbons-mask" maskUnits="objectBoundingBox">
                <rect width="1" height="1" fill="black" />
                {/* 5 natural chef squeeze-bottle ribbon strokes laced diagonally across the brownie */}
                <path
                  d="M 0.08,0.22 Q 0.32,0.14 0.58,0.26 T 0.94,0.30 M 0.04,0.40 Q 0.36,0.32 0.66,0.44 T 0.96,0.50 M 0.06,0.58 Q 0.38,0.50 0.68,0.62 T 0.94,0.68 M 0.10,0.76 Q 0.42,0.68 0.72,0.80 T 0.90,0.86"
                  fill="none"
                  stroke="white"
                  strokeWidth="0.055"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </mask>
            </defs>
          </svg>

          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-300 animate-in fade-in ${
              composition.drizzleType === "white-chocolate"
                ? "mix-blend-screen opacity-90"
                : "mix-blend-multiply opacity-95"
            }`}
            style={{
              zIndex: 18,
              maskImage: "url(#drizzle-ribbons-mask)",
              WebkitMaskImage: "url(#drizzle-ribbons-mask)",
            }}
          >
            <Image
              src={composition.drizzleImageUrl}
              alt="Artisanal dessert drizzle"
              fill
              sizes="650px"
              className="object-cover"
            />
          </div>
        </>
      )}

      {/* 5. Realistic Edible Bakery Lettering / Inscription Plaque */}
      {composition.hasCustomLettering && (
        <div className="absolute inset-x-6 bottom-6 z-20 flex justify-center pointer-events-none animate-in fade-in zoom-in-95 duration-300">
          <div className="px-5 py-2.5 rounded-2xl bg-cocoa-950/85 backdrop-blur-md border border-amber-200/25 shadow-boutique text-center max-w-[90%]">
            <p className="font-serif italic text-sm tracking-wide text-amber-200 font-medium drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              &ldquo;{composition.letteringText}&rdquo;
            </p>
            <span className="text-[9px] font-sans uppercase font-bold tracking-[0.2em] text-cream-200/70 block mt-0.5">
              Hand-Piped Kitchen Inscription
            </span>
          </div>
        </div>
      )}

      {/* 6. Dietary Badge (100% Eggless) */}
      {composition.isEggless && (
        <div className="absolute top-4 right-4 z-20">
          <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-sage-900/85 backdrop-blur-xs text-sage-200 border border-sage-400/30 shadow-soft flex items-center gap-1">
            🌿 100% Eggless
          </span>
        </div>
      )}

      {/* 7. Level 2 AI Realistic Preview Loading Overlay */}
      {isGeneratingRealistic && (
        <div className="absolute inset-0 bg-cocoa-950/85 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center text-cream-50 space-y-3 animate-in fade-in duration-300">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-amber-300 animate-spin" />
            </div>
            <Sparkles className="w-4 h-4 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <div className="space-y-1 max-w-xs">
            <h4 className="font-serif text-base font-semibold text-cream-50">
              Creating your photorealistic preview...
            </h4>
            <p className="text-xs text-cream-200/80 leading-relaxed">
              Rendering real chocolate crinkle crust, molten texture, and physical toppings in high definition.
            </p>
          </div>
        </div>
      )}

      {/* 8. Level 2 AI Trigger Floating Pill */}
      {onRequestRealisticPreview && !isGeneratingRealistic && (
        <div className="absolute bottom-4 right-4 z-20">
          <button
            type="button"
            onClick={onRequestRealisticPreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-50/90 hover:bg-cream-50 backdrop-blur-md text-cocoa-950 text-[11px] font-bold shadow-soft border border-cocoa-900/10 cursor-pointer transition-all hover:scale-105 active:scale-95"
            title="Generate a high-definition photorealistic bakery photograph"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-600" />
            <span>AI Render</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default CompositionCanvas;
