export interface BrownieStyle {
  id: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  basePreviewImage?: string;
  aspectRatio?: string;
  supportedWeights: string[]; // references WeightOption IDs
  supportsEggless: boolean;
  supportsLetters?: boolean;
  supportsNumbers?: boolean;
  supportsMultipleFlavours?: boolean;
  supportsQuantity?: boolean;
  minQuantity?: number;
  sortOrder: number;
  active: boolean;
}

export interface CustomizationFlavour {
  id: string;
  name: string;
  tagline?: string;
  description: string;
  tastingNotes: string[];
  image?: string;
  previewLayerUrl?: string;
  colorHint?: string;
  recommendedToppingIds?: string[];
  isCustom?: boolean;
  sortOrder: number;
  active: boolean;
}

export type ToppingCategory = "nuts" | "crunch" | "drizzle" | "spread" | "decoration";

export interface ToppingPreviewConfig {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  opacity?: number;
  zIndex?: number;
  blendMode?: "normal" | "multiply" | "overlay" | "soft-light" | "screen";
  scatterPattern?: "all-over" | "dense-center" | "perimeter" | "diagonal";
}

export interface CustomizationTopping {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ToppingCategory;
  image: string;
  previewLayerUrl?: string;
  previewConfig?: ToppingPreviewConfig;
  compatibleStyles: string[]; // references BrownieStyle IDs
  recommendedFlavourIds?: string[]; // references CustomizationFlavour IDs
  priceAdjustment?: number | null;
  sortOrder: number;
  active: boolean;
}

export interface WeightOption {
  id: string;
  label: string;
  description?: string;
  value: string;
  sortOrder: number;
  active: boolean;
}

export interface AddOnOption {
  id: string;
  name: string;
  description: string;
  priceAdjustment?: number | null;
  sortOrder: number;
  active: boolean;
}

export interface OccasionOption {
  id: string;
  name: string;
  tagline?: string;
  themeColor?: string;
  sortOrder: number;
  active: boolean;
}

export interface BoxPieceConfig {
  pieceIndex: number;
  name?: string;
  flavourId?: string;
  toppingId?: string;
  drizzleId?: string;
}

export interface CanonicalCustomization {
  style: string;
  shape: string;
  flavour: string;
  customFlavourText?: string;
  size: string;
  toppings: string[];
  drizzle: string;
  decorations: string[];
  theme: string;
  text: string;
  eggless: boolean;
  extras: string[];
  preferredDate?: string;
  specialInstructions?: string;
  boxConfiguration?: BoxPieceConfig[];
}

export interface CustomizationState {
  styleId: string;
  flavourId: string;
  customFlavourText?: string;
  boxFlavours?: string[]; // for assorted box
  selectedToppings: string[]; // CustomizationTopping IDs
  weightId: string;
  customWeightText?: string;
  isEggless: boolean;
  personalisationText?: string; // letter/number text
  quantity: number;
  selectedExtras: string[]; // AddOnOption IDs
  occasion?: string;
  preferredDate?: string;
  specialInstructions?: string;
  previewMode?: "layered" | "enhanced";
  previewImageUrl?: string;
  previewStatus?: "idle" | "composing" | "generating" | "success" | "fallback";
}

export interface CustomBrownieEnquiry {
  style: string;
  shape?: string;
  flavour?: string;
  customFlavour?: string;
  toppings?: string[];
  decorations?: string[];
  weight?: string;
  size?: string;
  eggless?: boolean;
  text?: string;
  quantity?: number;
  extras?: string[];
  theme?: string;
  occasion?: string;
  preferredDate?: string;
  specialInstructions?: string;
  previewImage?: string;
}
