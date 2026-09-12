import { NextRequest, NextResponse } from "next/server";
import {
  visualBrownieStyles,
  visualFlavours,
  visualToppings,
} from "@/data/customizationAssets";
import { customizationAddOns } from "@/data/customization";
import {
  buildBrownieGenerationPrompt,
  getCustomizationCacheKey,
  matchPhotorealisticBrownieAsset,
  BrownieCustomizationInput,
} from "@/lib/customizer/promptBuilder";

// Server-side in-memory generation cache (prevents duplicate calls & saves cost)
const previewCache = new Map<string, {
  previewImageUrl: string;
  altText: string;
  description: string;
  timestamp: number;
}>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      styleId,
      flavourId,
      customFlavourText,
      weightId,
      size,
      personalisationText,
      isEggless,
      theme,
      occasion,
      decorations,
    } = body;

    const rawToppings: string[] = body.selectedToppings || body.toppings || [];
    const rawExtras: string[] = body.selectedExtras || body.extras || [];

    const style = visualBrownieStyles.find((s) => s.id === styleId) || visualBrownieStyles[0];
    const flavour = visualFlavours.find((f) => f.id === flavourId) || visualFlavours[0];
    const matchedToppings = visualToppings.filter((t) => rawToppings.includes(t.id));
    const matchedExtras = customizationAddOns.filter((a) => rawExtras.includes(a.id));

    const customizationInput: BrownieCustomizationInput = {
      styleId: style.id,
      styleName: style.name,
      shape: style.name,
      flavourId: flavour.id,
      flavourName: flavour.isCustom && customFlavourText ? customFlavourText : flavour.name,
      customFlavourText,
      weightId: weightId,
      size: size || weightId,
      selectedToppings: rawToppings,
      toppingNames: matchedToppings.map((t) => t.name),
      selectedExtras: rawExtras,
      extraNames: matchedExtras.map((a) => a.name),
      decorations: Array.isArray(decorations) ? decorations : undefined,
      personalisationText,
      isEggless,
      theme: theme || occasion,
      occasion,
    };

    // 1. Check Server-Side Cache
    const cacheKey = getCustomizationCacheKey(customizationInput);
    if (previewCache.has(cacheKey)) {
      const cached = previewCache.get(cacheKey)!;
      return NextResponse.json({
        success: true,
        mode: "enhanced",
        renderType: "photorealistic",
        previewImageUrl: cached.previewImageUrl,
        previewUrl: cached.previewImageUrl,
        altText: cached.altText,
        description: cached.description,
        styleName: style.name,
        flavourName: customizationInput.flavourName,
        toppings: matchedToppings.map((t) => t.name),
        extras: matchedExtras.map((a) => a.name),
        cached: true,
      });
    }

    // 2. Build Structured Generation Prompt (Private, Server-Only)
    const promptDetails = buildBrownieGenerationPrompt(customizationInput);

    // 3. Check for external AI image generation service (e.g. DALL-E, Imagen)
    let finalImageUrl: string | null = null;
    const openaiApiKey = process.env.OPENAI_API_KEY;

    if (openaiApiKey) {
      try {
        const aiResponse = await fetch("https://api.openai.com/v1/images/generations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiApiKey}`,
          },
          body: JSON.stringify({
            model: "dall-e-3",
            prompt: promptDetails.prompt,
            n: 1,
            size: "1024x1024",
            quality: "standard",
            response_format: "url",
          }),
        });

        if (aiResponse.ok) {
          const aiData = await aiResponse.json();
          if (aiData.data?.[0]?.url) {
            finalImageUrl = aiData.data[0].url;
          }
        }
      } catch (aiErr) {
        console.warn("[Generate Preview API] AI generation failed, using photorealistic asset:", aiErr);
      }
    }

    // 4. Photorealistic Fallback / Asset Matcher
    if (!finalImageUrl) {
      finalImageUrl = matchPhotorealisticBrownieAsset(customizationInput);
    }

    // 5. Store in Server Cache (Max 500 entries)
    if (previewCache.size > 500) {
      const oldestKey = previewCache.keys().next().value;
      if (oldestKey) previewCache.delete(oldestKey);
    }
    previewCache.set(cacheKey, {
      previewImageUrl: finalImageUrl,
      altText: promptDetails.altText,
      description: promptDetails.description,
      timestamp: Date.now(),
    });

    return NextResponse.json({
      success: true,
      mode: "enhanced",
      renderType: "photorealistic",
      previewImageUrl: finalImageUrl,
      previewUrl: finalImageUrl,
      altText: promptDetails.altText,
      description: promptDetails.description,
      styleName: style.name,
      flavourName: customizationInput.flavourName,
      toppings: matchedToppings.map((t) => t.name),
      extras: matchedExtras.map((a) => a.name),
      aspectRatio: "1:1",
    });
  } catch (err) {
    console.error("[Generate Preview API] Error:", err);
    const fallbackImage = "/customizer/previews/classic-fudge-choc-chips.jpg";
    return NextResponse.json({
      success: false,
      mode: "fallback",
      renderType: "standard-fallback",
      previewImageUrl: fallbackImage,
      previewUrl: fallbackImage,
      altText: "Handcrafted Couverture Brownie",
      description: "Artisanal brownie freshly baked in our boutique kitchen.",
      aspectRatio: "1:1",
      message: "We could not create the enhanced preview right now. Your selections have been preserved.",
    });
  }
}

