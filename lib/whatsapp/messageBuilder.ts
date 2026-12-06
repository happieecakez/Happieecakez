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
    details.push(data.productName.trim());
  }
  if (data.offerName && data.offerName.trim()) {
    details.push(`Special Offer: ${data.offerName.trim()}`);
  }
  if (data.weight && data.weight.trim()) {
    details.push(`Weight: ${data.weight.trim()}`);
  }
  if (data.priceShown && data.priceShown.trim()) {
    details.push(`Price shown: ${data.priceShown.trim()}`);
  }
  if (data.eggless !== undefined) {
    details.push(`Eggless: ${data.eggless ? "Yes" : "No"}`);
  }
  if (data.quantity && data.quantity > 1) {
    details.push(`Quantity: ${data.quantity}`);
  }

  const header = "Hi Happiee-Cakez 👋";
  const intro = "I'm interested in:";
  const detailsBlock = details.join("\n");
  const footer = "Please share availability and ordering details.";

  return cleanBlocks([header, intro, detailsBlock, footer]);
}

export function buildCustomizationEnquiryMessage(data: CustomEnquiryData): string {
  const header = "Hi Happiee-Cakez 👋";
  const intro = "I would like to enquire about a customized brownie.";

  const shape =
    data.shape ||
    (data.style.toLowerCase().includes("letter")
      ? `Letter '${data.text || "H"}'`
      : data.style.toLowerCase().includes("number")
      ? `Number '${data.text || "5"}'`
      : data.style.toLowerCase().includes("box")
      ? "Gift Box (Assorted)"
      : data.style.toLowerCase().includes("slab")
      ? "Celebration Slab"
      : data.style.toLowerCase().includes("individual")
      ? "Individual Brownies"
      : "Square Brownie");

  const flavour = data.customFlavour
    ? `${data.flavour || "Bespoke"} (${data.customFlavour})`
    : data.flavour || "Classic Fudge";

  const size =
    data.size ||
    (data.quantity && data.quantity > 1
      ? `${data.quantity} Packs (${data.weight || "Standard"})`
      : data.weight || "500g");

  const toppings =
    data.toppings && data.toppings.length > 0
      ? data.toppings.filter(Boolean).join(", ")
      : "None (Pure Couverture)";

  const decorations =
    data.decorations && data.decorations.length > 0
      ? data.decorations.filter(Boolean).join(", ")
      : data.extras && data.extras.length > 0
      ? data.extras.filter(Boolean).join(", ")
      : "Standard bakery finish";

  const text = data.text && data.text.trim() ? `"${data.text.trim()}"` : "None";

  // Simplified atelier flow (Style, Flavour, Drizzle, Message, Price)
  if (data.drizzle !== undefined && !data.toppings?.length && !data.decorations?.length) {
    const lines = [
      `Style: ${data.style.trim()}`,
      `Flavour: ${flavour}`,
      `Drizzle: ${data.drizzle.trim() || "None"}`,
    ];
    if (data.text && data.text.trim()) {
      lines.push(`Personalised Message: "${data.text.trim()}"`);
    }
    if (data.estimatedPrice && data.estimatedPrice.trim()) {
      lines.push(`Estimated Price: ${data.estimatedPrice.trim()}`);
    }
    const footer = "Please confirm availability and ordering details.";
    return cleanBlocks([header, intro, lines.join("\n"), footer]);
  }

  const theme = data.theme || data.occasion || "Celebration";

  const eggless = data.eggless !== undefined ? (data.eggless ? "Yes" : "No") : "No";

  const detailsBlock = [
    `Style: ${data.style.trim()}`,
    `Shape: ${shape}`,
    `Flavour: ${flavour}`,
    `Size: ${size}`,
    `Toppings: ${toppings}`,
    `Decoration: ${decorations}`,
    `Text: ${text}`,
    `Theme: ${theme}`,
    `Eggless: ${eggless}`,
  ].join("\n");

  const additionalNotes: string[] = [];
  if (data.preferredDate && data.preferredDate.trim()) {
    additionalNotes.push(`Preferred Date: ${data.preferredDate.trim()}`);
  }
  if (data.specialInstructions && data.specialInstructions.trim()) {
    additionalNotes.push(`Special Instructions: ${data.specialInstructions.trim()}`);
  }

  const notesBlock = additionalNotes.length > 0 ? additionalNotes.join("\n") : null;
  const footer = "Please confirm availability and price.";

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
