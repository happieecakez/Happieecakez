/**
 * Centralized Business Configuration for Happiee-Cakez
 * Single source of truth for contact details, brand metadata, and WhatsApp numbers.
 */

export const BUSINESS_CONFIG = {
  name: "Happiee-Cakez",
  tagline: "YOUR DAILY DOSE OF HAPPINESS",
  phone: "9150045343",
  phoneDisplay: "+91 91500 45343",
  phoneIntl: "919150045343",
  whatsappNumber: "9150045343",
  instagram: "@happiee.cakez",
  instagramUrl: "https://instagram.com/happiee.cakez",
  email: "orders@happiee-cakez.com",
  kitchenHours: "10:00 AM – 9:00 PM (Daily)",
  location: "Boutique Artisan Bakery, Chennai, India",
  websiteUrl: "https://happiee-cakez.com",
} as const;

export type BusinessConfig = typeof BUSINESS_CONFIG;
