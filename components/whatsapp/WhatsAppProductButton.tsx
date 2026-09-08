"use client";

import React from "react";
import { WhatsAppButton, WhatsAppButtonProps } from "./WhatsAppButton";
import { ProductEnquiryData } from "@/lib/whatsapp/types";

export interface WhatsAppProductButtonProps
  extends Omit<WhatsAppButtonProps, "payload"> {
  productName: string;
  productId?: string;
  weight?: string;
  eggless?: boolean;
  quantity?: number;
}

export const WhatsAppProductButton: React.FC<WhatsAppProductButtonProps> = ({
  productName,
  productId,
  weight,
  eggless,
  quantity,
  sourcePage = "product",
  children = "Enquire on WhatsApp",
  ...rest
}) => {
  const productData: ProductEnquiryData = {
    productName,
    productId,
    weight,
    eggless,
    quantity,
  };

  return (
    <WhatsAppButton
      payload={{ type: "product", data: productData }}
      sourcePage={sourcePage}
      {...rest}
    >
      {children}
    </WhatsAppButton>
  );
};
