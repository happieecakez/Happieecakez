import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Offer, OfferStatus } from "@/types/offer";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isOfferActive(offer: Offer, now: Date = new Date()): boolean {
  if (!offer.active) return false;
  if (offer.startAt && new Date(offer.startAt) > now) return false;
  if (offer.endAt && new Date(offer.endAt) < now) return false;
  return true;
}

export function getOfferStatus(offer: Offer, now: Date = new Date()): OfferStatus {
  if (!offer.active) return "inactive";
  if (offer.endAt && new Date(offer.endAt) < now) return "expired";
  if (offer.startAt && new Date(offer.startAt) > now) return "scheduled";
  return "active";
}
