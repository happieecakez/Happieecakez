export type EnquiryType =
  | "product"
  | "custom"
  | "general"
  | "bulk"
  | "offer";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "interested"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface Enquiry {
  id: string;
  created_at: string;
  customer_name?: string | null;
  phone?: string | null;
  email?: string | null;
  enquiry_type: EnquiryType;
  product_id?: string | null;
  product_name?: string | null;
  customization_data?: Record<string, unknown> | null;
  message: string;
  preferred_date?: string | null;
  source_page: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  status: EnquiryStatus;
  admin_notes?: string | null;
  offer_id?: string | null;
  offer_name?: string | null;
}

export interface CreateEnquiryInput {
  customer_name?: string;
  phone?: string;
  email?: string;
  enquiry_type: EnquiryType;
  product_id?: string;
  product_name?: string;
  offer_id?: string;
  offer_name?: string;
  customization_data?: Record<string, unknown>;
  message: string;
  preferred_date?: string;
  source_page?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  hp_field?: string; // Honeypot anti-spam
}
