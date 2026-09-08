"use client";

import React from "react";
import { WhatsAppButton, WhatsAppButtonProps } from "./WhatsAppButton";
import { OfferEnquiryData } from "@/lib/whatsapp/types";

export interface WhatsAppOfferButtonProps
  extends Omit<WhatsAppButtonProps, "payload"> {
  offerName: string;
  offerDescription?: string;
  productName?: string;
  offerId?: string;
}

export const WhatsAppOfferButton: React.FC<WhatsAppOfferButtonProps> = ({
  offerName,
  offerDescription,
  productName,
  offerId,
  sourcePage = "offer",
  children = "Enquire About This Offer",
  ...rest
}) => {
  const offerData: OfferEnquiryData = {
    offerName,
    offerDescription,
    productName,
    offerId,
  };

  return (
    <WhatsAppButton
      payload={{ type: "offer", data: offerData }}
      sourcePage={sourcePage}
      {...rest}
    >
      {children}
    </WhatsAppButton>
  );
};
