import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  CanonicalCustomization,
  BoxPieceConfig,
} from "@/types/customization";

export interface ScatterCluster {
  x: number; // percentage center
  y: number; // percentage center
  width: number; // percentage width
  height: number; // percentage height
  rotation: number; // degrees
  scale: number;
  opacity: number;
}

export interface ToppingLayerConfig {
  id: string;
  name: string;
  imageUrl: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  scale?: number;
  opacity?: number;
  zIndex?: number;
  blendMode?: "normal" | "multiply" | "overlay" | "soft-light" | "screen";
  scatterClusters?: ScatterCluster[];
}

export interface BoxPieceRenderLayer {
  pieceIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  perspectiveScale: number;
  toppingId?: string;
  toppingName?: string;
  toppingImageUrl?: string;
  drizzleImageUrl?: string;
}

export interface CompositionState {
  styleId?: string;
  style?: string;
  shapeLetter?: string;
  shapeNumber?: string;
  shape?: string;
  flavourId?: string;
  flavour?: string;
  customFlavourText?: string;
  weightId?: string;
  size?: string;
  selectedToppingIds?: string[];
  toppings?: string[];
  selectedDrizzleId?: string;
  drizzle?: string;
  selectedDecorationIds?: string[];
  decorations?: string[];
  personalisationText?: string;
  text?: string;
  isEggless?: boolean;
  eggless?: boolean;
  themeName?: string;
  theme?: string;
  themeColor?: string;
  styles?: BrownieStyle[];
  flavours?: CustomizationFlavour[];
  toppingsList?: CustomizationTopping[];
  initialToppings?: CustomizationTopping[];
  boxConfiguration?: BoxPieceConfig[];
}

export interface CompositionResult {
  baseImageUrl: string;
  altText: string;
  shapeDescription: string;
  flavourDescription: string;
  activeIngredientsList: string[];
  hasCustomLettering: boolean;
  letteringText: string;
  drizzleType?: "chocolate" | "caramel" | "white-chocolate" | "nutella" | "none";
  drizzleImageUrl?: string;
  activeDecorations: string[];
  toppingLayers: ToppingLayerConfig[];
  isEggless: boolean;
  isBoxStyle?: boolean;
  boxPieces?: BoxPieceRenderLayer[];
}

// 6-Piece Box Compartment Coordinates (mapped to perspective of brownie-box-gourmet.jpg)
export const BOX_COMPARTMENT_COORDINATES = [
  { pieceIndex: 0, x: 37, y: 45, width: 17, height: 17, rotation: -4, perspectiveScale: 0.9 },
  { pieceIndex: 1, x: 54, y: 49, width: 17, height: 17, rotation: -3, perspectiveScale: 0.92 },
  { pieceIndex: 2, x: 72, y: 53, width: 18, height: 18, rotation: -2, perspectiveScale: 0.94 },
  { pieceIndex: 3, x: 29, y: 58, width: 20, height: 20, rotation: -5, perspectiveScale: 1.02 },
  { pieceIndex: 4, x: 47, y: 63, width: 20, height: 20, rotation: -4, perspectiveScale: 1.05 },
  { pieceIndex: 5, x: 65, y: 68, width: 21, height: 21, rotation: -3, perspectiveScale: 1.08 },
];

// Natural food scatter profiles with varied sizes, realistic clustering, and natural perspective
const TOPPING_SCATTER_PROFILES: Record<string, ScatterCluster[]> = {
  "choc-chips": [
    { x: 32, y: 34, width: 26, height: 26, rotation: -14, scale: 1.05, opacity: 0.98 },
    { x: 66, y: 35, width: 22, height: 22, rotation: 18, scale: 0.95, opacity: 0.95 },
    { x: 48, y: 46, width: 16, height: 16, rotation: 6, scale: 0.85, opacity: 0.9 },
    { x: 42, y: 65, width: 28, height: 28, rotation: -8, scale: 1.08, opacity: 0.98 },
    { x: 72, y: 68, width: 23, height: 23, rotation: 22, scale: 0.95, opacity: 0.92 },
    { x: 24, y: 58, width: 15, height: 15, rotation: -22, scale: 0.82, opacity: 0.88 },
    { x: 58, y: 24, width: 14, height: 14, rotation: 32, scale: 0.8, opacity: 0.88 },
    { x: 78, y: 48, width: 15, height: 15, rotation: -10, scale: 0.84, opacity: 0.9 },
  ],
  "oreo-crumbs": [
    { x: 48, y: 28, width: 28, height: 28, rotation: 14, scale: 1.05, opacity: 0.98 },
    { x: 26, y: 48, width: 24, height: 24, rotation: -18, scale: 0.95, opacity: 0.95 },
    { x: 62, y: 58, width: 27, height: 27, rotation: 8, scale: 1.02, opacity: 0.98 },
    { x: 38, y: 72, width: 24, height: 24, rotation: -12, scale: 0.95, opacity: 0.95 },
    { x: 32, y: 25, width: 16, height: 16, rotation: 25, scale: 0.85, opacity: 0.9 },
    { x: 74, y: 38, width: 15, height: 15, rotation: -10, scale: 0.82, opacity: 0.88 },
    { x: 56, y: 44, width: 18, height: 18, rotation: -5, scale: 0.88, opacity: 0.9 },
    { x: 68, y: 76, width: 15, height: 15, rotation: 30, scale: 0.82, opacity: 0.88 },
  ],
  "biscoff-crumbs": [
    { x: 36, y: 24, width: 27, height: 27, rotation: -10, scale: 1.05, opacity: 0.98 },
    { x: 72, y: 46, width: 26, height: 26, rotation: 24, scale: 1.0, opacity: 0.95 },
    { x: 26, y: 70, width: 24, height: 24, rotation: -16, scale: 0.95, opacity: 0.95 },
    { x: 56, y: 72, width: 27, height: 27, rotation: 10, scale: 1.02, opacity: 0.98 },
    { x: 46, y: 50, width: 17, height: 17, rotation: -5, scale: 0.85, opacity: 0.9 },
    { x: 62, y: 28, width: 15, height: 15, rotation: 18, scale: 0.82, opacity: 0.88 },
    { x: 22, y: 38, width: 16, height: 16, rotation: -25, scale: 0.85, opacity: 0.9 },
    { x: 78, y: 64, width: 14, height: 14, rotation: 15, scale: 0.8, opacity: 0.88 },
  ],
  "pistachios": [
    { x: 30, y: 38, width: 25, height: 25, rotation: -14, scale: 1.02, opacity: 0.98 },
    { x: 60, y: 30, width: 26, height: 26, rotation: 16, scale: 1.0, opacity: 0.98 },
    { x: 36, y: 62, width: 24, height: 24, rotation: 22, scale: 0.95, opacity: 0.95 },
    { x: 68, y: 68, width: 25, height: 25, rotation: -10, scale: 1.0, opacity: 0.98 },
    { x: 50, y: 48, width: 16, height: 16, rotation: 4, scale: 0.85, opacity: 0.9 },
    { x: 24, y: 24, width: 15, height: 15, rotation: -30, scale: 0.82, opacity: 0.88 },
    { x: 76, y: 44, width: 15, height: 15, rotation: 12, scale: 0.82, opacity: 0.88 },
    { x: 45, y: 78, width: 16, height: 16, rotation: -15, scale: 0.85, opacity: 0.9 },
  ],
  "hazelnuts": [
    { x: 38, y: 30, width: 26, height: 26, rotation: 12, scale: 1.02, opacity: 0.98 },
    { x: 65, y: 42, width: 25, height: 25, rotation: -16, scale: 1.0, opacity: 0.98 },
    { x: 32, y: 66, width: 24, height: 24, rotation: 25, scale: 0.95, opacity: 0.95 },
    { x: 60, y: 64, width: 27, height: 27, rotation: -8, scale: 1.05, opacity: 0.98 },
    { x: 48, y: 48, width: 18, height: 18, rotation: -4, scale: 0.88, opacity: 0.9 },
    { x: 25, y: 45, width: 16, height: 16, rotation: 20, scale: 0.85, opacity: 0.9 },
    { x: 72, y: 24, width: 15, height: 15, rotation: -22, scale: 0.82, opacity: 0.88 },
  ],
  "almonds": [
    { x: 46, y: 35, width: 27, height: 27, rotation: 32, scale: 1.05, opacity: 0.98 },
    { x: 25, y: 42, width: 25, height: 25, rotation: -24, scale: 0.95, opacity: 0.95 },
    { x: 70, y: 62, width: 26, height: 26, rotation: 14, scale: 1.0, opacity: 0.98 },
    { x: 48, y: 72, width: 23, height: 23, rotation: -18, scale: 0.92, opacity: 0.92 },
    { x: 34, y: 22, width: 17, height: 17, rotation: 15, scale: 0.85, opacity: 0.9 },
    { x: 62, y: 25, width: 16, height: 16, rotation: -35, scale: 0.82, opacity: 0.88 },
    { x: 60, y: 48, width: 18, height: 18, rotation: 8, scale: 0.88, opacity: 0.9 },
  ],
  "strawberries": [
    { x: 34, y: 40, width: 29, height: 29, rotation: -16, scale: 1.05, opacity: 0.98 },
    { x: 65, y: 38, width: 29, height: 29, rotation: 22, scale: 1.02, opacity: 0.98 },
    { x: 50, y: 62, width: 31, height: 31, rotation: 6, scale: 1.08, opacity: 0.98 },
    { x: 28, y: 66, width: 22, height: 22, rotation: -28, scale: 0.92, opacity: 0.95 },
    { x: 70, y: 65, width: 22, height: 22, rotation: 15, scale: 0.92, opacity: 0.95 },
  ],
  "walnuts": [
    { x: 28, y: 36, width: 27, height: 27, rotation: -18, scale: 1.05, opacity: 0.98 },
    { x: 66, y: 32, width: 26, height: 26, rotation: 16, scale: 1.0, opacity: 0.98 },
    { x: 45, y: 56, width: 28, height: 28, rotation: 4, scale: 1.08, opacity: 0.98 },
    { x: 70, y: 68, width: 25, height: 25, rotation: -14, scale: 0.95, opacity: 0.95 },
    { x: 30, y: 68, width: 18, height: 18, rotation: 22, scale: 0.88, opacity: 0.9 },
  ],
  "choc-shards": [
    { x: 42, y: 36, width: 32, height: 32, rotation: -25, scale: 1.05, opacity: 0.98 },
    { x: 62, y: 58, width: 34, height: 34, rotation: 15, scale: 1.08, opacity: 0.98 },
  ],
  "sprinkles": [
    { x: 30, y: 30, width: 26, height: 26, rotation: 0, scale: 1.0, opacity: 0.95 },
    { x: 70, y: 35, width: 26, height: 26, rotation: 45, scale: 1.0, opacity: 0.95 },
    { x: 35, y: 65, width: 26, height: 26, rotation: 90, scale: 1.0, opacity: 0.95 },
    { x: 65, y: 65, width: 26, height: 26, rotation: 135, scale: 1.0, opacity: 0.95 },
  ],
};

const DEFAULT_GENERIC_SCATTER: ScatterCluster[] = [
  { x: 35, y: 35, width: 26, height: 26, rotation: 0, scale: 1.0, opacity: 0.95 },
  { x: 65, y: 40, width: 25, height: 25, rotation: 20, scale: 0.95, opacity: 0.95 },
  { x: 45, y: 65, width: 27, height: 27, rotation: -10, scale: 1.0, opacity: 0.95 },
];

const FLAVOUR_IMAGE_MAP: Record<string, string> = {
  "classic-fudge": "/customizer/previews/classic-pure-fudge.jpg",
  "triple-chocolate": "/customizer/flavours/triple-chocolate.jpg",
  "nutella": "/customizer/flavours/nutella.jpg",
  "biscoff": "/customizer/flavours/biscoff.jpg",
  "lotus-biscoff": "/customizer/flavours/biscoff.jpg",
  "oreo": "/customizer/flavours/oreo.jpg",
  "oreo-overload": "/customizer/flavours/oreo.jpg",
  "salted-caramel": "/customizer/flavours/salted-caramel.jpg",
  "pistachio": "/customizer/flavours/pistachio.jpg",
  "almond": "/customizer/flavours/almond.jpg",
  "brookie": "/customizer/previews/brookie-cookie-topping.jpg",
  "choco-lava": "/customizer/flavours/choco-lava.jpg",
  "dark-chocolate": "/customizer/flavours/dark-chocolate.jpg",
  "white-chocolate": "/customizer/flavours/white-chocolate.jpg",
};

type CombinedInputState = Partial<CompositionState & CanonicalCustomization>;

/**
 * Resolves the instant Live Level 1 composite preview.
 * Consumes the canonical customization state and outputs authoritative base image,
 * box compartments (for brownie-box), active topping scatter layers, and drizzle layers.
 */
export function resolveBrownieComposition(
  state: CompositionState | CanonicalCustomization,
  options?: {
    styles?: BrownieStyle[];
    flavours?: CustomizationFlavour[];
    toppings?: CustomizationTopping[];
  }
): CompositionResult {
  const s = state as CombinedInputState;
  const styleId = s.styleId || s.style || "classic-brownie";
  const flavourId = s.flavourId || s.flavour || "classic-fudge";
  const rawShape = s.shape || s.shapeLetter || s.shapeNumber || "H";
  const selectedToppingIds: string[] = s.selectedToppingIds || s.toppings || [];
  const selectedDrizzleId: string = s.selectedDrizzleId || s.drizzle || "none";
  const selectedDecorationIds: string[] = s.selectedDecorationIds || s.decorations || [];
  const personalisationText: string = s.personalisationText || s.text || "";
  const isEggless: boolean = typeof s.isEggless === "boolean" ? s.isEggless : Boolean(s.eggless);
  const themeName: string = s.themeName || s.theme || "Celebration";
  const customBoxConfig = s.boxConfiguration || [];

  const styles = options?.styles || s.styles || [];
  const flavours = options?.flavours || s.flavours || [];
  const toppings = options?.toppings || s.toppingsList || s.initialToppings || [];

  const currentStyle = styles.find((st: BrownieStyle) => st.id === styleId);
  const currentFlavour = flavours.find((f: CustomizationFlavour) => f.id === flavourId);
  const fid = (flavourId || "").toLowerCase();
  const textUpper = personalisationText.trim().toUpperCase();

  const matchedToppings = toppings.filter((t: CustomizationTopping) => selectedToppingIds.includes(t.id));
  const matchedDecorations = toppings.filter((t: CustomizationTopping) => selectedDecorationIds.includes(t.id));
  const hasDrizzle = selectedDrizzleId && selectedDrizzleId !== "none";

  const allItemIds = [
    ...selectedToppingIds,
    ...selectedDecorationIds,
    ...(hasDrizzle ? [selectedDrizzleId] : []),
  ];

  const hasStrawberries = allItemIds.some((id) => id.includes("strawberr"));
  const hasShards = allItemIds.some((id) => id.includes("shard") || id.includes("curl"));
  const hasBiscoff = fid.includes("biscoff") || allItemIds.some((id) => id.includes("biscoff"));
  const hasNutella = fid.includes("nutella") || allItemIds.some((id) => id.includes("nutella"));
  const hasChips = allItemIds.some((id) => id.includes("choc-chips") || id.includes("chocolate-chips"));
  const hasPistachios = allItemIds.some((id) => id.includes("pistachio"));
  const hasAlmonds = allItemIds.some((id) => id.includes("almond"));
  const hasHazelnuts = allItemIds.some((id) => id.includes("hazelnut"));
  const hasOreo = fid.includes("oreo") || allItemIds.some((id) => id.includes("oreo"));
  const isBrookie = fid.includes("brookie") || styleId.includes("brookie") || allItemIds.some((id) => id.includes("cookie"));

  let baseImageUrl = "/customizer/previews/classic-pure-fudge.jpg";
  let shapeDescription = "Square Brownie Slab";
  let isBoxStyle = false;
  let boxPieces: BoxPieceRenderLayer[] | undefined = undefined;

  // -------------------------------------------------------------
  // 1. BROWNIE BOX LOGIC (Multiple Brownies with Different Finishes)
  // -------------------------------------------------------------
  if (styleId === "brownie-box" || styleId.includes("box")) {
    isBoxStyle = true;
    shapeDescription = "Assorted Gourmet Brownie Box (6 Pieces)";
    baseImageUrl = "/customizer/previews/brownie-box-gourmet.jpg";

    // Default assortment pairing or user selections mapped to 6 compartments
    const defaultPieceToppings = [
      "oreo-crumbs",
      "biscoff-crumbs",
      "pistachios",
      "hazelnuts",
      "choc-chips",
      "strawberries",
    ];

    // Priority: customBoxConfig -> selectedToppingIds distributed across pieces -> default assortment
    boxPieces = BOX_COMPARTMENT_COORDINATES.map((coord, idx) => {
      const customPiece = customBoxConfig.find((p) => p.pieceIndex === idx);
      let topId = customPiece?.toppingId;

      if (!topId) {
        if (selectedToppingIds.length > 0) {
          topId = selectedToppingIds[idx % selectedToppingIds.length];
        } else {
          topId = defaultPieceToppings[idx];
        }
      }

      const matched = toppings.find((t: CustomizationTopping) => t.id === topId);
      const imageUrl = matched?.image || `/customizer/toppings/${topId}.jpg`;

      return {
        pieceIndex: idx,
        x: coord.x,
        y: coord.y,
        width: coord.width,
        height: coord.height,
        rotation: coord.rotation,
        perspectiveScale: coord.perspectiveScale,
        toppingId: topId,
        toppingName: matched?.name || topId,
        toppingImageUrl: imageUrl,
      };
    });
  }
  // -------------------------------------------------------------
  // 2. GEOMETRIC SHAPES (Letter, Number, Favors, Brookie)
  // -------------------------------------------------------------
  else if (styleId === "letter-brownie" || styleId.includes("letter")) {
    const letter = (rawShape || textUpper || "H").slice(0, 1).toUpperCase();
    shapeDescription = `Letter '${letter}' Brownie`;

    if (letter === "H" || hasStrawberries || hasShards || hasNutella) {
      baseImageUrl = "/customizer/previews/letter-h-nutella-strawberries.jpg";
    } else if (letter === "B") {
      baseImageUrl = "/customizer/previews/letter-b-chocolate.jpg";
    } else {
      baseImageUrl = "/customizer/previews/letter-a-chocolate.jpg";
    }
  } else if (styleId === "number-brownie" || styleId.includes("number")) {
    const digits = rawShape || textUpper.replace(/[^0-9]/g, "") || "5";
    shapeDescription = `Number '${digits}' Brownie`;

    if (digits.includes("5") || hasBiscoff) {
      baseImageUrl = "/customizer/previews/number-5-biscoff.jpg";
    } else {
      baseImageUrl = "/customizer/previews/number-23-pistachio.jpg";
    }
  } else if (styleId === "individual-brownies" || styleId.includes("indiv")) {
    shapeDescription = "Individual Brownie Favors";
    baseImageUrl = "/customizer/previews/individual-brownies.jpg";
  } else if (isBrookie) {
    shapeDescription = "Dual-Layer Brookie";
    baseImageUrl = "/customizer/previews/brookie-cookie-topping.jpg";
  }
  // -------------------------------------------------------------
  // 3. MASTER PRE-BAKED COMBINATIONS
  // -------------------------------------------------------------
  else if ((fid.includes("fudge") || fid.includes("classic") || fid.includes("dark") || fid === "") && hasChips && hasDrizzle && selectedToppingIds.length === 1) {
    shapeDescription = "Classic Fudge Brownie with Chocolate Chips & Ganache";
    baseImageUrl = "/customizer/previews/classic-fudge-chips-ganache.jpg";
  } else if (hasNutella && hasStrawberries) {
    shapeDescription = "Nutella Brownie with Fresh Strawberries & Chocolate Chips";
    baseImageUrl = "/customizer/previews/classic-nutella-strawberries-chips.jpg";
  } else if (hasNutella && (hasPistachios || hasAlmonds || hasHazelnuts)) {
    shapeDescription = "Nutella Brownie with Roasted Nuts";
    baseImageUrl = "/customizer/previews/classic-nutella-pistachio-chips.jpg";
  } else if (hasBiscoff && hasDrizzle && selectedDrizzleId.includes("white") && selectedToppingIds.length <= 1) {
    shapeDescription = "Lotus Biscoff Brownie with Speculoos Crumbs & White Chocolate Drizzle";
    baseImageUrl = "/customizer/previews/classic-biscoff-white-drizzle.jpg";
  } else if (hasOreo && hasDrizzle && selectedToppingIds.length <= 1) {
    shapeDescription = "Oreo Crunch Brownie with Cookie Crumbs & Chocolate Drizzle";
    baseImageUrl = "/customizer/previews/classic-oreo-chocolate-drizzle.jpg";
  } else if (fid.includes("caramel") && selectedDrizzleId.includes("caramel") && selectedToppingIds.length === 0) {
    shapeDescription = "Salted Caramel Brownie with Golden Caramel Drizzle";
    baseImageUrl = "/customizer/previews/classic-salted-caramel-drizzle.jpg";
  } else if (styleId === "slab-brownie" || styleId.includes("slab")) {
    shapeDescription = "Celebration Slab Brownie";
    baseImageUrl = "/customizer/previews/slab-celebration-brownie.jpg";
  }
  // -------------------------------------------------------------
  // 4. DYNAMIC FLAVOUR BASES
  // -------------------------------------------------------------
  else if (FLAVOUR_IMAGE_MAP[flavourId]) {
    shapeDescription = `${currentFlavour?.name || "Artisan"} Brownie`;
    baseImageUrl = FLAVOUR_IMAGE_MAP[flavourId];
  } else if (currentFlavour?.previewLayerUrl) {
    shapeDescription = `${currentFlavour.name} Brownie`;
    baseImageUrl = currentFlavour.previewLayerUrl;
  } else if (currentFlavour?.image) {
    shapeDescription = `${currentFlavour.name} Brownie`;
    baseImageUrl = currentFlavour.image;
  } else {
    shapeDescription = "Classic Fudge Brownie";
    baseImageUrl = "/customizer/previews/classic-pure-fudge.jpg";
  }

  // Admin style override if present
  if (currentStyle?.basePreviewImage && !baseImageUrl.includes("/previews/") && !baseImageUrl.includes("/flavours/")) {
    baseImageUrl = currentStyle.basePreviewImage;
  }

  // -------------------------------------------------------------
  // 5. NATURAL SCATTER TOPPING LAYERS (For non-box styles)
  // -------------------------------------------------------------
  const toppingLayers: ToppingLayerConfig[] = [];

  const isMasterPrebaked = baseImageUrl.includes("classic-fudge-chips-ganache.jpg") ||
    baseImageUrl.includes("classic-nutella-strawberries-chips.jpg") ||
    baseImageUrl.includes("classic-biscoff-white-drizzle.jpg") ||
    baseImageUrl.includes("classic-oreo-chocolate-drizzle.jpg") ||
    baseImageUrl.includes("classic-salted-caramel-drizzle.jpg") ||
    baseImageUrl.includes("letter-h-nutella-strawberries.jpg");

  if (!isBoxStyle) {
    selectedToppingIds.forEach((topId, index) => {
      if (isMasterPrebaked) {
        if (baseImageUrl.includes("chips") && topId.includes("chips")) return;
        if (baseImageUrl.includes("strawberr") && topId.includes("strawberr")) return;
        if (baseImageUrl.includes("biscoff") && topId.includes("biscoff")) return;
        if (baseImageUrl.includes("oreo") && topId.includes("oreo")) return;
      }

      const matched = toppings.find((t: CustomizationTopping) => t.id === topId);
      const imageUrl = matched?.image || `/customizer/toppings/${topId}.jpg`;
      const scatter = TOPPING_SCATTER_PROFILES[topId] || DEFAULT_GENERIC_SCATTER;

      toppingLayers.push({
        id: topId,
        name: matched?.name || topId,
        imageUrl,
        zIndex: 10 + index,
        blendMode: "normal",
        scatterClusters: scatter,
      });
    });

    selectedDecorationIds.forEach((decId, index) => {
      const matched = toppings.find((t: CustomizationTopping) => t.id === decId);
      const imageUrl = matched?.image || `/customizer/toppings/${decId}.jpg`;
      const scatter = TOPPING_SCATTER_PROFILES[decId] || DEFAULT_GENERIC_SCATTER;

      toppingLayers.push({
        id: decId,
        name: matched?.name || decId,
        imageUrl,
        zIndex: 20 + index,
        blendMode: "normal",
        scatterClusters: scatter,
      });
    });
  }

  // -------------------------------------------------------------
  // 6. DRIZZLE LAYER
  // -------------------------------------------------------------
  let drizzleType: CompositionResult["drizzleType"] = "none";
  let drizzleImageUrl: string | undefined = undefined;

  if (selectedDrizzleId && selectedDrizzleId !== "none" && !isBoxStyle) {
    if (selectedDrizzleId.includes("caramel")) {
      drizzleType = "caramel";
      drizzleImageUrl = "/customizer/drizzles/salted-caramel.jpg";
    } else if (selectedDrizzleId.includes("white")) {
      drizzleType = "white-chocolate";
      drizzleImageUrl = "/customizer/drizzles/white-chocolate.jpg";
    } else if (selectedDrizzleId.includes("nutella")) {
      drizzleType = "nutella";
      drizzleImageUrl = "/customizer/flavours/nutella.jpg";
    } else {
      drizzleType = "chocolate";
      drizzleImageUrl = "/customizer/drizzles/dark-ganache.jpg";
    }

    if (baseImageUrl.includes("classic-fudge-chips-ganache.jpg") && drizzleType === "chocolate") {
      drizzleImageUrl = undefined;
    } else if (baseImageUrl.includes("classic-salted-caramel-drizzle.jpg") && drizzleType === "caramel") {
      drizzleImageUrl = undefined;
    } else if (baseImageUrl.includes("classic-biscoff-white-drizzle.jpg") && drizzleType === "white-chocolate") {
      drizzleImageUrl = undefined;
    } else if (baseImageUrl.includes("classic-oreo-chocolate-drizzle.jpg") && drizzleType === "chocolate") {
      drizzleImageUrl = undefined;
    }
  }

  const activeIngredientsList = [
    currentFlavour?.name || "Couverture Chocolate",
    ...matchedToppings.map((t: CustomizationTopping) => t.name),
    ...matchedDecorations.map((d: CustomizationTopping) => d.name),
    ...(hasDrizzle ? [
      selectedDrizzleId.includes("caramel") ? "Salted Caramel Drizzle" :
      selectedDrizzleId.includes("white") ? "White Chocolate Drizzle" :
      selectedDrizzleId.includes("nutella") ? "Nutella Drizzle" :
      "70% Dark Ganache Drizzle"
    ] : []),
  ];

  const altText = `Freshly baked ${shapeDescription} for ${themeName} with ${activeIngredientsList.join(", ")}`;

  return {
    baseImageUrl,
    altText,
    shapeDescription,
    flavourDescription: currentFlavour?.name || "Classic Fudge",
    activeIngredientsList,
    hasCustomLettering: Boolean(personalisationText && personalisationText.trim().length > 0),
    letteringText: personalisationText.trim(),
    drizzleType,
    drizzleImageUrl,
    activeDecorations: matchedDecorations.map((d: CustomizationTopping) => d.name),
    toppingLayers,
    isEggless,
    isBoxStyle,
    boxPieces,
  };
}
