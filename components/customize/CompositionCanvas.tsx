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
                    maskImage: "radial-gradient(circle at center, black 65%, transparent 98%)",
                    WebkitMaskImage: "radial-gradient(circle at center, black 65%, transparent 98%)",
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

      {/* 4. Artisanal Drizzle Layer (70% Dark Ganache, Salted Caramel, White Chocolate, Nutella) */}
      {!composition.isBoxStyle && composition.drizzleImageUrl && composition.drizzleType && composition.drizzleType !== "none" && (
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 animate-in fade-in"
          style={{ zIndex: 18 }}
        >
          <defs>
            <filter id="drizzle-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="1" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.55" />
            </filter>
            <linearGradient id="ganache-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2b1107" />
              <stop offset="45%" stopColor="#180703" />
              <stop offset="100%" stopColor="#0f0301" />
            </linearGradient>
            <linearGradient id="caramel-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d9892b" />
              <stop offset="50%" stopColor="#b56715" />
              <stop offset="100%" stopColor="#874305" />
            </linearGradient>
            <linearGradient id="white-choc-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fffbf4" />
              <stop offset="45%" stopColor="#f4e7d0" />
              <stop offset="100%" stopColor="#dfceb0" />
            </linearGradient>
            <linearGradient id="nutella-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4e2614" />
              <stop offset="50%" stopColor="#36170a" />
              <stop offset="100%" stopColor="#240c03" />
            </linearGradient>
          </defs>
          <g filter="url(#drizzle-shadow)">
            <path
              d="M 30,85 Q 120,55 230,105 T 375,120 M 20,160 Q 140,130 260,175 T 385,200 M 25,230 Q 150,200 270,250 T 380,270 M 40,305 Q 170,270 290,320 T 365,345"
              fill="none"
              stroke={
                composition.drizzleType === "caramel"
                  ? "url(#caramel-grad)"
                  : composition.drizzleType === "white-chocolate"
                  ? "url(#white-choc-grad)"
                  : composition.drizzleType === "nutella"
                  ? "url(#nutella-grad)"
                  : "url(#ganache-grad)"
              }
              strokeWidth={composition.drizzleType === "white-chocolate" ? "14" : "18"}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={composition.drizzleType === "white-chocolate" ? 0.95 : 0.98}
            />
            {/* Fine glossy specular highlight ribbon */}
            <path
              d="M 35,83 Q 120,53 230,103 T 370,118 M 25,158 Q 140,128 260,173 T 380,198 M 30,228 Q 150,198 270,248 T 375,268 M 45,303 Q 170,268 290,318 T 360,343"
              fill="none"
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={composition.drizzleType === "white-chocolate" ? 0.6 : 0.35}
            />
          </g>
        </svg>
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
