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

export interface CustomizationTopping {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ToppingCategory;
  image: string;
  previewLayerUrl?: string;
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
  flavour?: string;
  customFlavour?: string;
  toppings?: string[];
  weight?: string;
  eggless?: boolean;
  text?: string;
  quantity?: number;
  extras?: string[];
  occasion?: string;
  preferredDate?: string;
  specialInstructions?: string;
  previewImage?: string;
}
