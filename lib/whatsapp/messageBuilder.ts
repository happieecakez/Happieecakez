import {
  ProductEnquiryData,
  CustomEnquiryData,
  GeneralEnquiryData,
  BulkEnquiryData,
  OfferEnquiryData,
  WhatsAppEnquiryPayload,
} from "./types";

/**
 * Normalizes message blocks, filtering out empty lines, undefined, and null values.
 */
function cleanBlocks(blocks: (string | null | undefined)[]): string {
  return blocks
    .filter((b): b is string => Boolean(b && b.trim()))
    .map((b) => b.trim())
    .join("\n\n");
}

export function buildProductEnquiryMessage(data: ProductEnquiryData): string {
  const details: string[] = [];

  if (data.productName) {
    details.push(`Product: ${data.productName.trim()}`);
  }
  if (data.offerName && data.offerName.trim()) {
    details.push(`Special Offer: ${data.offerName.trim()}`);
  }
  if (data.weight && data.weight.trim()) {
    details.push(`Weight: ${data.weight.trim()}`);
  }
  if (data.eggless !== undefined) {
    details.push(`Eggless: ${data.eggless ? "Yes" : "No"}`);
  }
  if (data.quantity && data.quantity > 0) {
    details.push(`Quantity: ${data.quantity}`);
  }

  const header = "Hi Happiee-Cakez 👋";
  const intro = "I'm interested in:";
  const detailsBlock = details.join("\n");
  const footer = "Please share the price and availability.";

  return cleanBlocks([header, intro, detailsBlock, footer]);
}

export function buildCustomizationEnquiryMessage(data: CustomEnquiryData): string {
  const header = "Hi Happiee-Cakez 👋";
  const intro = "I'd like to enquire about a custom brownie.";

  const details: string[] = [];

  if (data.offerName && data.offerName.trim()) {
    details.push(`Offer: ${data.offerName.trim()}`);
  }
  if (data.style && data.style.trim()) {
    details.push(`Style: ${data.style.trim()}`);
  }
  if (data.text && data.text.trim()) {
    details.push(`Number/Text: ${data.text.trim()}`);
  }
  if (data.flavour && data.flavour.trim()) {
    details.push(`Flavour: ${data.flavour.trim()}`);
  }
  if (data.customFlavour && data.customFlavour.trim()) {
    details.push(`Custom flavour: ${data.customFlavour.trim()}`);
  }
  if (data.toppings && data.toppings.length > 0) {
    details.push(`Toppings: ${data.toppings.filter(Boolean).join(", ")}`);
  }
  if (data.weight && data.weight.trim()) {
    details.push(`Weight: ${data.weight.trim()}`);
  }
  if (data.eggless !== undefined) {
    details.push(`Eggless: ${data.eggless ? "Yes" : "No"}`);
  }
  if (data.quantity && data.quantity > 1) {
    details.push(`Quantity: ${data.quantity}`);
  }
  if (data.extras && data.extras.length > 0) {
    details.push(`Extras: ${data.extras.filter(Boolean).join(", ")}`);
  }
  if (data.occasion && data.occasion.trim()) {
    details.push(`Occasion: ${data.occasion.trim()}`);
  }
  if (data.preferredDate && data.preferredDate.trim()) {
    details.push(`Preferred date: ${data.preferredDate.trim()}`);
  }

  const detailsBlock = details.join("\n");

  const notesBlock =
    data.specialInstructions && data.specialInstructions.trim()
      ? `Special instructions:\n${data.specialInstructions.trim()}`
      : null;

  const footer = "Please share the price and availability.";

  return cleanBlocks([header, intro, detailsBlock, notesBlock, footer]);
}

export function buildGeneralEnquiryMessage(data?: GeneralEnquiryData): string {
  const header = "Hi Happiee-Cakez 👋";

  let body = "I have a question about your brownies.";
  if (data?.message && data.message.trim()) {
    body = `I have a question about your brownies:\n\n"${data.message.trim()}"`;
  }

  const footer = "Please help me.";

  return cleanBlocks([header, body, footer]);
}

export function buildBulkEnquiryMessage(data: BulkEnquiryData): string {
  const header = "Hi Happiee-Cakez 👋";
  const intro = "I'm interested in a bulk brownie order.";

  const blocks: (string | null)[] = [header, intro];

  if (data.eventType && data.eventType.trim()) {
    blocks.push(`Event:\n${data.eventType.trim()}`);
  }
  if (data.quantity) {
    blocks.push(`Quantity:\n${data.quantity}`);
  }
  if (data.preferredDate && data.preferredDate.trim()) {
    blocks.push(`Preferred date:\n${data.preferredDate.trim()}`);
  }
  if (data.flavour && data.flavour.trim()) {
    blocks.push(`Flavour:\n${data.flavour.trim()}`);
  }
  if (data.customization && data.customization.trim()) {
    blocks.push(`Customization:\n${data.customization.trim()}`);
  }
  if (data.additionalDetails && data.additionalDetails.trim()) {
    blocks.push(`Additional details:\n${data.additionalDetails.trim()}`);
  }

  blocks.push("Please share pricing and availability.");

  return cleanBlocks(blocks);
}

export function buildOfferEnquiryMessage(data: OfferEnquiryData): string {
  const header = "Hi Happiee-Cakez 👋";
  const intro = "I'm interested in this offer:";

  const blocks: (string | null)[] = [
    header,
    intro,
    `Offer:\n${data.offerName.trim()}`,
  ];

  if (data.offerDescription && data.offerDescription.trim()) {
    blocks.push(data.offerDescription.trim());
  }

  if (data.productName && data.productName.trim()) {
    blocks.push(`Product:\n${data.productName.trim()}`);
  }

  blocks.push("Please share the current price and availability.");

  return cleanBlocks(blocks);
}

export function generateWhatsAppMessage(payload: WhatsAppEnquiryPayload): string {
  switch (payload.type) {
    case "product":
      return buildProductEnquiryMessage(payload.data);
    case "custom":
      return buildCustomizationEnquiryMessage(payload.data);
    case "general":
      return buildGeneralEnquiryMessage(payload.data);
    case "bulk":
      return buildBulkEnquiryMessage(payload.data);
    case "offer":
      return buildOfferEnquiryMessage(payload.data);
    default:
      return "Hi Happiee-Cakez! I would like to enquire about ordering brownies.";
  }
}
