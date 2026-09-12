import { CustomizationTopping, AddOnOption } from "@/types/customization";

export interface PriceCalculationInput {
  styleId: string;
  flavourId: string;
  weightId: string;
  quantity?: number;
  selectedToppingIds?: string[];
  selectedDrizzleId?: string;
  selectedDecorationIds?: string[];
  selectedExtraIds?: string[];
  toppingsList?: CustomizationTopping[];
  addOnsList?: AddOnOption[];
}

export interface PriceCalculationResult {
  basePrice: number | null;
  toppingsTotal: number;
  extrasTotal: number;
  totalPrice: number | null;
  formatted: string;
  isEnquiryOnly: boolean;
}

const SPECIALTY_FLAVOUR_IDS = new Set([
  "nutella",
  "biscoff",
  "pistachio",
  "brookie",
  "triple-chocolate",
  "dark-chocolate",
  "white-chocolate",
  "almond",
  "salted-caramel",
  "choco-lava",
  "oreo",
]);

/**
 * Calculates live estimated price based on real bakery pricing schedule.
 */
export function calculateBrowniePrice(input: PriceCalculationInput): PriceCalculationResult {
  const {
    styleId,
    flavourId,
    weightId,
    quantity = 1,
    selectedToppingIds = [],
    selectedDrizzleId,
    selectedDecorationIds = [],
    selectedExtraIds = [],
    toppingsList = [],
    addOnsList = [],
  } = input;

  if (weightId === "weight-custom") {
    return {
      basePrice: null,
      toppingsTotal: 0,
      extrasTotal: 0,
      totalPrice: null,
      formatted: "Price on enquiry",
      isEnquiryOnly: true,
    };
  }

  const isSpecialty = SPECIALTY_FLAVOUR_IDS.has(flavourId.toLowerCase());
  let basePrice: number | null = null;

  // 1. Calculate Base Price
  if (styleId === "letter-brownie" || styleId === "number-brownie") {
    switch (weightId) {
      case "weight-500g":
        basePrice = 800;
        break;
      case "weight-1kg":
        basePrice = 1500;
        break;
      case "weight-1-5kg":
        basePrice = 2100;
        break;
      case "weight-2kg":
        basePrice = 2700;
        break;
      default:
        basePrice = 800;
    }
  } else if (styleId === "brownie-box") {
    switch (weightId) {
      case "box-6":
      case "weight-250g":
        basePrice = 400;
        break;
      case "box-12":
      case "weight-500g":
        basePrice = 750;
        break;
      case "box-16":
      case "weight-1kg":
        basePrice = 1350;
        break;
      default:
        basePrice = 750;
    }
  } else if (styleId === "slab-brownie") {
    switch (weightId) {
      case "weight-500g":
        basePrice = 500;
        break;
      case "weight-1kg":
        basePrice = 950;
        break;
      case "weight-1-5kg":
        basePrice = 1400;
        break;
      case "weight-2kg":
        basePrice = 1800;
        break;
      default:
        basePrice = 950;
    }
  } else if (styleId === "individual-brownies") {
    switch (weightId) {
      case "indiv-6":
        basePrice = 350;
        break;
      case "indiv-12":
        basePrice = 650;
        break;
      case "indiv-24":
        basePrice = 1200;
        break;
      case "indiv-50":
        basePrice = 2400;
        break;
      default:
        basePrice = (quantity || 6) * 60;
    }
  } else {
    // Classic Square Brownie
    switch (weightId) {
      case "weight-250g":
        basePrice = isSpecialty ? 400 : 250;
        break;
      case "weight-500g":
        basePrice = isSpecialty ? 750 : 450;
        break;
      case "weight-750g":
        basePrice = isSpecialty ? 1100 : 600;
        break;
      case "weight-1kg":
        basePrice = isSpecialty ? 1400 : 700;
        break;
      case "weight-1-5kg":
        basePrice = isSpecialty ? 2000 : 1050;
        break;
      case "weight-2kg":
        basePrice = isSpecialty ? 2600 : 1400;
        break;
      default:
        basePrice = isSpecialty ? 750 : 450;
    }
  }

  // 2. Calculate Toppings & Decorations Total
  let toppingsTotal = 0;
  const allActiveItemIds = new Set([
    ...selectedToppingIds,
    ...(selectedDrizzleId && selectedDrizzleId !== "none" ? [selectedDrizzleId] : []),
    ...selectedDecorationIds,
  ]);

  for (const top of toppingsList) {
    if (allActiveItemIds.has(top.id) && typeof top.priceAdjustment === "number" && top.priceAdjustment > 0) {
      toppingsTotal += top.priceAdjustment;
    }
  }

  // 3. Calculate Extras Total
  let extrasTotal = 0;
  for (const extra of addOnsList) {
    if (selectedExtraIds.includes(extra.id) && typeof extra.priceAdjustment === "number" && extra.priceAdjustment > 0) {
      extrasTotal += extra.priceAdjustment;
    }
  }

  const totalPrice = basePrice !== null ? basePrice + toppingsTotal + extrasTotal : null;

  return {
    basePrice,
    toppingsTotal,
    extrasTotal,
    totalPrice,
    formatted: totalPrice !== null ? `₹${totalPrice}` : "Price on enquiry",
    isEnquiryOnly: totalPrice === null,
  };
}
