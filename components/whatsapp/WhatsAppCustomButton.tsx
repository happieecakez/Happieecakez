"use client";

import React from "react";
import { WhatsAppButton, WhatsAppButtonProps } from "./WhatsAppButton";
import { CustomEnquiryData } from "@/lib/whatsapp/types";

export interface WhatsAppCustomButtonProps
  extends Omit<WhatsAppButtonProps, "payload"> {
  customEnquiry: CustomEnquiryData;
}

export const WhatsAppCustomButton: React.FC<WhatsAppCustomButtonProps> = ({
  customEnquiry,
  sourcePage = "customize",
  children = "Send Custom Enquiry on WhatsApp",
  ...rest
}) => {
  return (
    <WhatsAppButton
      payload={{ type: "custom", data: customEnquiry }}
      sourcePage={sourcePage}
      {...rest}
    >
      {children}
    </WhatsAppButton>
  );
};
