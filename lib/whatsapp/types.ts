export interface ProductEnquiryData {
  productName: string;
  weight?: string;
  eggless?: boolean;
  quantity?: number;
  productId?: string;
  offerName?: string;
}

export interface CustomEnquiryData {
  style: string;
  text?: string;
  flavour?: string;
  customFlavour?: string;
  toppings?: string[];
  weight?: string;
  eggless?: boolean;
  quantity?: number;
  extras?: string[];
  occasion?: string;
  preferredDate?: string;
  specialInstructions?: string;
  offerName?: string;
  previewImage?: string;
}

export interface GeneralEnquiryData {
  message?: string;
  source?: string;
}

export interface BulkEnquiryData {
  name?: string;
  phone?: string;
  eventType: string;
  quantity: number | string;
  preferredDate?: string;
  flavour?: string;
  customization?: string;
  additionalDetails?: string;
}

export interface OfferEnquiryData {
  offerName: string;
  offerDescription?: string;
  productName?: string;
  offerId?: string;
}

export type WhatsAppEnquiryPayload =
  | { type: "product"; data: ProductEnquiryData }
  | { type: "custom"; data: CustomEnquiryData }
  | { type: "general"; data?: GeneralEnquiryData }
  | { type: "bulk"; data: BulkEnquiryData }
  | { type: "offer"; data: OfferEnquiryData };
