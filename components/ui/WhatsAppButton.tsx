"use client";

import React from "react";
import {
  WhatsAppButton as BaseWhatsAppButton,
} from "@/components/whatsapp/WhatsAppButton";
import { WhatsAppEnquiryPayload } from "@/lib/whatsapp/types";
import { type ProductOrderEnquiry } from "@/lib/whatsapp";
import { type CustomBrownieEnquiry } from "@/types/customization";

export interface WhatsAppButtonProps {
  productName?: string;
  productOrder?: ProductOrderEnquiry;
  customBrownieEnquiry?: CustomBrownieEnquiry;
  customMessage?: string;
  customizationDetails?: {
    type?: string;
    weight?: string;
    lettersOrNumbers?: string;
    eggless?: boolean;
    flavours?: string;
    occasion?: string;
    notes?: string;
  };
  children?: React.ReactNode;
  variant?: "primary" | "secondary" | "subtle" | "floating";
  size?: "sm" | "md" | "lg";
  className?: string;
  showIcon?: boolean;
  sourcePage?: string;
  onClick?: (e: React.MouseEvent) => void;
  onSuccess?: (enquiryId?: string) => void;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  productName,
  productOrder,
  customBrownieEnquiry,
  customMessage,
  customizationDetails,
  children = "Enquire on WhatsApp",
  variant = "primary",
  size = "md",
  className,
  showIcon = true,
  sourcePage = "website",
  onClick,
  onSuccess,
}) => {
  let payload: WhatsAppEnquiryPayload;

  if (customBrownieEnquiry) {
    payload = {
      type: "custom",
      data: {
        style: customBrownieEnquiry.style,
        text: customBrownieEnquiry.text,
        flavour: customBrownieEnquiry.flavour,
        customFlavour: customBrownieEnquiry.customFlavour,
        toppings: customBrownieEnquiry.toppings,
        weight: customBrownieEnquiry.weight,
        eggless: customBrownieEnquiry.eggless,
        quantity: customBrownieEnquiry.quantity,
        extras: customBrownieEnquiry.extras,
        occasion: customBrownieEnquiry.occasion,
        preferredDate: customBrownieEnquiry.preferredDate,
        specialInstructions: customBrownieEnquiry.specialInstructions,
        previewImage: customBrownieEnquiry.previewImage,
      },
    };
  } else if (productOrder) {
    payload = {
      type: "product",
      data: {
        productName: productOrder.productName,
        weight: productOrder.weight,
        priceShown: productOrder.priceShown,
        eggless: productOrder.eggless,
        quantity: productOrder.quantity,
        offerName: productOrder.offerName,
      },
    };
  } else if (customizationDetails) {
    payload = {
      type: "custom",
      data: {
        style: customizationDetails.type || "Custom Brownie",
        text: customizationDetails.lettersOrNumbers,
        weight: customizationDetails.weight,
        eggless: customizationDetails.eggless,
        flavour: customizationDetails.flavours,
        occasion: customizationDetails.occasion,
        specialInstructions: customizationDetails.notes,
      },
    };
  } else if (productName) {
    payload = {
      type: "product",
      data: { productName },
    };
  } else if (customMessage) {
    payload = {
      type: "general",
      data: { message: customMessage },
    };
  } else {
    payload = {
      type: "general",
    };
  }

  return (
    <BaseWhatsAppButton
      payload={payload}
      sourcePage={sourcePage}
      variant={variant}
      size={size}
      className={className}
      showIcon={showIcon}
      onClick={onClick}
      onSuccess={onSuccess}
    >
      {children}
    </BaseWhatsAppButton>
  );
};

export default WhatsAppButton;
