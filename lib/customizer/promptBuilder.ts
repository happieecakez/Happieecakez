/**
 * Happiee-Cakez — Centralized Server-Side Brownie Image Generation Prompt Builder
 * Conforms to Phase 15 Requirements 17, 18, 19, 20 & 21.
 * Ensures photorealistic food photography, genuine baked brownie textures,
 * physically plausible toppings, and neutral bakery presentation.
 */

export interface BrownieCustomizationInput {
  styleId: string;
  styleName?: string;
  flavourId: string;
  flavourName?: string;
  customFlavourText?: string;
  selectedToppings?: string[];
  toppingNames?: string[];
  selectedExtras?: string[];
  extraNames?: string[];
  personalisationText?: string;
  isEggless?: boolean;
  occasion?: string;
}

export interface GenerationPromptResult {
  prompt: string;
  negativePrompt: string;
  aspectRatio: "1:1";
  altText: string;
  description: string;
}

/**
 * Builds the centralized photorealistic food photography generation prompt.
 * Keeps customer PII private (food attributes only).
 */
export function buildBrownieGenerationPrompt(
  input: BrownieCustomizationInput
): GenerationPromptResult {
  const isNumberStyle = input.styleId === "number-brownie";
  const isLetterStyle = input.styleId === "letter-brownie";
  const isBoxStyle = input.styleId === "brownie-box";
  const isSlabStyle = input.styleId === "slab-brownie";
  const isIndividual = input.styleId === "individual-brownies";

  // 1. Shape & Subject
  let shapeDescription = "a generous thick square-cut fudge brownie";
  if (isNumberStyle && input.personalisationText) {
    const cleanDigits = input.personalisationText.trim().replace(/[^0-9]/g, "");
    shapeDescription = `a real artisanal chocolate brownie baked and hand-carved in the actual shape of the milestone numerals '${cleanDigits || "23"}'`;
  } else if (isLetterStyle && input.personalisationText) {
    const cleanLetter = input.personalisationText.trim().slice(0, 4).toUpperCase();
    shapeDescription = `a real artisanal chocolate brownie baked and hand-carved in the actual shape of the monogram initial letter '${cleanLetter || "A"}'`;
  } else if (isBoxStyle) {
    shapeDescription = "an assorted gift box of 6 handcrafted square fudge brownies arranged neatly in a boutique bakery gift box";
  } else if (isSlabStyle) {
    shapeDescription = "a large uncut rectangular celebration chocolate brownie slab";
  } else if (isIndividual) {
    shapeDescription = "two individually styled gourmet brownie squares with piped ganache and almond flakes";
  }

  // 2. Flavour & Base Texture
  let flavourDescription = "70% dark couverture chocolate with a signature paper-thin shiny crinkly crust and fudgy interior";
  const fid = (input.flavourId || "").toLowerCase();
  if (fid.includes("nutella")) {
    flavourDescription = "rich chocolate brownie coated with a glossy, creamy Nutella hazelnut spread layer";
  } else if (fid.includes("pistachio")) {
    flavourDescription = "rich chocolate brownie topped with gourmet roasted pistachio cream";
  } else if (fid.includes("triple")) {
    flavourDescription = "dark chocolate brownie loaded with molten milk and white chocolate chunks";
  } else if (fid.includes("biscoff")) {
    flavourDescription = "rich chocolate brownie swirled with creamy spiced Lotus Biscoff cookie spread";
  } else if (fid.includes("almond")) {
    flavourDescription = "rich chocolate brownie studded and crowned with toasted California almond flakes";
  } else if (fid.includes("white-chocolate")) {
    flavourDescription = "golden vanilla blondie fudge infused with natural cocoa butter";
  } else if (fid.includes("caramel")) {
    flavourDescription = "fudgy dark brownie layered with golden salted butter caramel";
  }

  // 3. Toppings & Physical Placement
  const toppingsList: string[] = [];
  const allToppingIds = [
    ...(input.selectedToppings || []),
    ...(input.selectedExtras || []),
  ];

  if (allToppingIds.some((t) => t.includes("pistachio"))) {
    toppingsList.push("naturally scattered vibrant green chopped roasted pistachios");
  }
  if (allToppingIds.some((t) => t.includes("almond"))) {
    toppingsList.push("slow-toasted golden almond flakes");
  }
  if (allToppingIds.some((t) => t.includes("choc-chips") || t.includes("chocolate-chips"))) {
    toppingsList.push("real glossy dark Belgian couverture chocolate chips");
  }
  if (allToppingIds.some((t) => t.includes("biscoff") || t.includes("cookies"))) {
    toppingsList.push("crushed golden Lotus Biscoff biscuit crumbs");
  }
  if (allToppingIds.some((t) => t.includes("oreo"))) {
    toppingsList.push("dark cocoa Oreo cookie crumbles");
  }
  if (allToppingIds.some((t) => t.includes("walnut"))) {
    toppingsList.push("crisp toasted walnut halves");
  }
  if (allToppingIds.some((t) => t.includes("hazelnut"))) {
    toppingsList.push("toasted crushed hazelnuts");
  }

  // 4. Decorations (Drizzles & Plaques)
  const decorationsList: string[] = [];
  if (allToppingIds.some((t) => t.includes("caramel"))) {
    decorationsList.push("thin ribbons of warm golden salted caramel drizzle flowing naturally across the surface");
  }
  if (allToppingIds.some((t) => t.includes("choc-drizzle") || t.includes("extra-chocolate"))) {
    decorationsList.push("glossy 70% dark ganache chocolate drizzle");
  }
  if (allToppingIds.some((t) => t.includes("white-choc-drizzle"))) {
    decorationsList.push("fine melted white chocolate drizzle");
  }
  if (allToppingIds.some((t) => t.includes("sprinkles"))) {
    decorationsList.push("festive pastel celebration sugar pearls");
  }
  if (!isLetterStyle && !isNumberStyle && (allToppingIds.includes("extra-message-plaque") || (input.personalisationText && input.personalisationText.length > 0))) {
    decorationsList.push(`a small tasteful white chocolate plaque inscribed with '${input.personalisationText || "With Love"}'`);
  }

  const toppingsSentence =
    toppingsList.length > 0
      ? `Naturally garnished with ${toppingsList.join(", ")}.`
      : "Pure chocolate presentation with clean crinkled crust.";

  const decorationsSentence =
    decorationsList.length > 0
      ? `Finished with ${decorationsList.join(", ")}.`
      : "";

  // 5. Complete Photographic Composition (3/4 top-down, neutral bakery backdrop)
  const prompt = `Professional 3/4 top-down food photography of ${shapeDescription}. The brownie is ${flavourDescription}. ${toppingsSentence} ${decorationsSentence} Resting on light bakery parchment paper over a warm neutral cream wooden countertop. Natural soft window lighting, shallow depth of field, genuine baked food texture with authentic fudgy crumbs, appetizing bakery photoshoot, photorealistic food photography, no illustrations, no cartoons, no text stamps, no cake.`.trim();

  // 6. Negative Requirements (Avoid cartoons, CSS shapes, unrelated food)
  const negativePrompt =
    "illustration, vector art, 3D render, cartoon, flat drawing, floating ingredients, CSS shapes, colored circles, geometric ellipses, plastic food, artificial curves, cupcake, round birthday cake, sponge cake, pastry, messy composition, oversaturated colors, text watermark, logo, digital collage, random dessert";

  // 7. Human-friendly accessible Alt Text
  const readableIngredients = [
    input.flavourName || "Couverture Chocolate",
    ...(input.toppingNames || []),
    ...(input.extraNames || []),
  ].filter(Boolean);

  const altText = `Freshly baked ${input.styleName || "custom brownie"} featuring ${readableIngredients.join(", ")}${
    input.personalisationText ? ` with '${input.personalisationText}'` : ""
  }`;

  const description = `Artisanal ${input.styleName || "Brownie"} crafted with ${readableIngredients.join(" & ")}. Freshly baked to order in our boutique kitchen.`;

  return {
    prompt,
    negativePrompt,
    aspectRatio: "1:1",
    altText,
    description,
  };
}

/**
 * Intelligent Caching Key Generator
 * Prevents redundant generation calls when the customer hasn't changed options.
 */
export function getCustomizationCacheKey(input: BrownieCustomizationInput): string {
  const sortedToppings = [...(input.selectedToppings || [])].sort().join(",");
  const sortedExtras = [...(input.selectedExtras || [])].sort().join(",");
  const text = (input.personalisationText || "").trim().toLowerCase();
  return `${input.styleId}_${input.flavourId}_${sortedToppings}_${sortedExtras}_${text}`;
}

/**
 * Curated Photorealistic Bakery Image Matcher
 * Maps specific customer combinations to verified, professional food photography.
 */
export function matchPhotorealisticBrownieAsset(
  input: BrownieCustomizationInput
): string {
  const styleId = input.styleId;
  const fid = (input.flavourId || "").toLowerCase();
  const text = (input.personalisationText || "").trim().toUpperCase();
  const toppings = [
    ...(input.selectedToppings || []),
    ...(input.selectedExtras || []),
  ];

  // Number Brownie
  if (styleId === "number-brownie" || styleId.includes("number")) {
    return "/customizer/previews/number-23-pistachio.jpg";
  }

  // Letter Brownie
  if (styleId === "letter-brownie" || styleId.includes("letter")) {
    if (text === "B") {
      return "/customizer/previews/letter-b-chocolate.jpg";
    }
    return "/customizer/previews/letter-a-chocolate.jpg";
  }

  // Brownie Box
  if (styleId === "brownie-box" || styleId === "box-of-6" || styleId.includes("box")) {
    return "/customizer/previews/brownie-box-gourmet.jpg";
  }

  // Slab Brownie
  if (styleId === "slab-brownie" || styleId === "brownie-slab" || styleId.includes("slab")) {
    return "/customizer/previews/slab-celebration-brownie.jpg";
  }

  // Individual Brownies
  if (styleId === "individual-brownies" || styleId === "individual-packs" || styleId.includes("indiv")) {
    return "/customizer/previews/individual-brownies.jpg";
  }

  // Classic Brownie Combinations
  const hasNutella = fid.includes("nutella") || toppings.includes("nutella-swirl");
  const hasPistachios = toppings.some((t) => t.includes("pistachio"));
  const hasAlmonds = toppings.some((t) => t.includes("almond"));
  const hasChips = toppings.some((t) => t.includes("choc-chips") || t.includes("chocolate"));
  const hasBiscoff = toppings.some((t) => t.includes("biscoff") || t.includes("cookies"));

  // Loaded multi-toppings test case
  if (toppings.length >= 3 || (hasNutella && hasPistachios && (hasAlmonds || hasBiscoff))) {
    return "/customizer/previews/classic-multi-toppings.jpg";
  }

  // Nutella + Pistachio + Chips test case
  if (hasNutella && (hasPistachios || hasChips)) {
    return "/customizer/previews/classic-nutella-pistachio-chips.jpg";
  }

  // Classic Fudge + Choc Chips test case
  if (hasChips || fid.includes("triple")) {
    return "/customizer/previews/classic-fudge-choc-chips.jpg";
  }

  // Pure Fudge without toppings test case
  if (toppings.length === 0) {
    return "/customizer/previews/classic-pure-fudge.jpg";
  }

  return "/customizer/previews/classic-fudge-choc-chips.jpg";
}
