/**
 * Centralized WhatsApp Integration Utility for Happiee-Cakez
 * Re-exports from config/business and lib/whatsapp services
 */

import { BUSINESS_CONFIG } from "@/config/business";
import {
  buildProductEnquiryMessage,
  buildCustomizationEnquiryMessage,
  buildGeneralEnquiryMessage,
  buildBulkEnquiryMessage,
  buildOfferEnquiryMessage,
} from "./whatsapp/messageBuilder";
import { generateWhatsAppUrl, openWhatsApp, normalizeIndianPhone } from "./whatsapp/service";
import {
  ProductEnquiryData,
  CustomEnquiryData,
  GeneralEnquiryData,
  BulkEnquiryData,
  OfferEnquiryData,
  WhatsAppEnquiryPayload,
} from "./whatsapp/types";
import { CustomBrownieEnquiry } from "@/types/customization";

export const BUSINESS_PHONE = BUSINESS_CONFIG.whatsappNumber;
export const BUSINESS_PHONE_INTL = BUSINESS_CONFIG.phoneIntl;
export const BUSINESS_PHONE_DISPLAY = BUSINESS_CONFIG.phoneDisplay;

export interface ProductOrderEnquiry {
  productName: string;
  weight?: string;
  priceShown?: string;
  eggless?: boolean;
  quantity?: number;
  offerName?: string;
}

export interface WhatsAppLinkParams {
  productName?: string;
  productOrder?: ProductOrderEnquiry;
  customBrownieEnquiry?: CustomBrownieEnquiry;
  category?: string;
  customizationDetails?: {
    type?: string;
    weight?: string;
    lettersOrNumbers?: string;
    eggless?: boolean;
    flavours?: string;
    occasion?: string;
    notes?: string;
  };
  customMessage?: string;
}

export function generateWhatsAppLink(params?: WhatsAppLinkParams): string {
  let message = "Hi Happiee-Cakez! I would like to enquire about ordering brownies.";

  if (params?.customMessage) {
    message = params.customMessage;
  } else if (params?.customBrownieEnquiry) {
    const c = params.customBrownieEnquiry;
    message = buildCustomizationEnquiryMessage({
      style: c.style,
      text: c.text,
      flavour: c.flavour,
      customFlavour: c.customFlavour,
      weight: c.weight,
      eggless: c.eggless,
      quantity: c.quantity,
      extras: c.extras,
      occasion: c.occasion,
      preferredDate: c.preferredDate,
      specialInstructions: c.specialInstructions,
    });
  } else if (params?.productOrder) {
    const o = params.productOrder;
    message = buildProductEnquiryMessage({
      productName: o.productName,
      weight: o.weight,
      priceShown: o.priceShown,
      eggless: o.eggless,
      quantity: o.quantity,
      offerName: o.offerName,
    });
  } else if (params?.customizationDetails) {
    const d = params.customizationDetails;
    message = buildCustomizationEnquiryMessage({
      style: d.type || "Custom Brownie",
      text: d.lettersOrNumbers,
      weight: d.weight,
      eggless: d.eggless,
      flavour: d.flavours,
      occasion: d.occasion,
      specialInstructions: d.notes,
    });
  } else if (params?.productName) {
    message = `Hi Happiee-Cakez! I'm interested in ordering "${params.productName}". Could you share details on availability and next steps?`;
  }

  return generateWhatsAppUrl(message);
}

export function formatWhatsAppNumber(phone: string): string {
  const normalized = normalizeIndianPhone(phone);
  if (!normalized) return "";
  return normalized.length === 10 ? `91${normalized}` : normalized;
}

// Re-export all functions & types
export {
  buildProductEnquiryMessage,
  buildCustomizationEnquiryMessage,
  buildGeneralEnquiryMessage,
  buildBulkEnquiryMessage,
  buildOfferEnquiryMessage,
  generateWhatsAppUrl,
  openWhatsApp,
  normalizeIndianPhone,
};

export type {
  ProductEnquiryData,
  CustomEnquiryData,
  GeneralEnquiryData,
  BulkEnquiryData,
  OfferEnquiryData,
  WhatsAppEnquiryPayload,
};
