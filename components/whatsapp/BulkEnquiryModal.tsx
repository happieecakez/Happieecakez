"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, Users, Calendar, Sparkles, Phone, User, MessageSquare, Loader2 } from "lucide-react";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import { buildBulkEnquiryMessage } from "@/lib/whatsapp/messageBuilder";
import {
  generateWhatsAppUrl,
  openWhatsApp,
  trackWhatsAppClick,
  submitEnquiryLead,
  normalizeIndianPhone,
} from "@/lib/whatsapp/service";
import { WhatsAppFallbackModal } from "./WhatsAppFallbackModal";
import { cn } from "@/lib/utils";

// Bulk Enquiry Form Schema
const BulkFormSchema = z.object({
  name: z.string().min(2, "Please enter your name or company name"),
  phone: z
    .string()
    .min(10, "Please enter a valid phone number")
    .refine((val) => {
      const clean = normalizeIndianPhone(val);
      return clean.length === 10;
    }, "Please enter a valid 10-digit Indian phone number"),
  eventType: z.string().min(1, "Please select an event type"),
  quantity: z
    .number({ invalid_type_error: "Quantity must be a number" })
    .min(20, "Bulk orders start at 20 portions"),
  preferredDate: z.string().optional(),
  flavour: z.string().optional(),
  customization: z.string().optional(),
  additionalDetails: z.string().optional(),
  hp_field: z.string().optional(), // Honeypot
});

type BulkFormValues = z.infer<typeof BulkFormSchema>;

interface BulkEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourcePage?: string;
}

const EVENT_OPTIONS = [
  "Corporate Gathering",
  "Birthday Celebration",
  "Wedding / Reception",
  "Gifting & Festive Hampers",
  "School / College Event",
  "Family Feast",
  "Other",
];

const FLAVOUR_PRESETS = [
  "Assorted Favourites Mix",
  "Classic Couverture Fudge Only",
  "Nutella & Biscoff Selection",
  "100% Eggless Assortment",
  "Custom Requested Mix",
];

export const BulkEnquiryModal: React.FC<BulkEnquiryModalProps> = ({
  isOpen,
  onClose,
  sourcePage = "bulk_modal",
}) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fallbackModal, setFallbackModal] = useState<{
    isOpen: boolean;
    message: string;
    url: string;
  }>({
    isOpen: false,
    message: "",
    url: "",
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BulkFormValues>({
    resolver: zodResolver(BulkFormSchema),
    defaultValues: {
      quantity: 50,
      eventType: "Corporate Gathering",
      flavour: "Assorted Favourites Mix",
    },
  });

  const selectedEvent = watch("eventType");
  const selectedFlavour = watch("flavour");

  if (!isOpen) return null;

  const onSubmit = async (values: BulkFormValues) => {
    setIsSubmitting(true);

    try {
      const message = buildBulkEnquiryMessage({
        name: values.name,
        phone: values.phone,
        eventType: values.eventType,
        quantity: values.quantity,
        preferredDate: values.preferredDate,
        flavour: values.flavour,
        customization: values.customization,
        additionalDetails: values.additionalDetails,
      });

      const url = generateWhatsAppUrl(message);

      trackWhatsAppClick("whatsapp_bulk_click", {
        source: sourcePage,
        quantity: values.quantity,
        event: values.eventType,
      });

      // Background Lead Capture
      await submitEnquiryLead({
        customer_name: values.name,
        phone: values.phone,
        enquiry_type: "bulk",
        message,
        preferred_date: values.preferredDate,
        source_page: sourcePage,
        customization_data: {
          quantity: values.quantity,
          eventType: values.eventType,
          flavour: values.flavour,
          customization: values.customization,
        },
        hp_field: values.hp_field,
      });

      // Open WhatsApp
      const openResult = openWhatsApp(url);
      if (openResult.fallbackNeeded) {
        setFallbackModal({
          isOpen: true,
          message,
          url,
        });
      } else {
        onClose();
      }
    } catch (err) {
      console.error("[BulkEnquiryModal] Submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Min date tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-cocoa-950/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200"
      >
        <div className="relative w-full max-w-xl bg-cream-50 rounded-3xl p-6 sm:p-8 border border-cocoa-900/20 shadow-boutique my-auto space-y-6 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-5 right-5 text-cocoa-700/60 hover:text-cocoa-950 p-1.5 rounded-full hover:bg-cream-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <RibbonBow className="w-7 h-4 text-cocoa-900" />
              <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-700">
                Events & Corporate Catering
              </span>
            </div>
            <h3
              id="bulk-modal-title"
              className="font-serif text-2xl sm:text-3xl text-cocoa-950 font-normal"
            >
              Bulk Brownie Pre-Orders
            </h3>
            <p className="text-xs sm:text-sm text-cocoa-800/80 leading-relaxed">
              Planning a party, conference, or celebration? Tell us your headcount and preferences, and we will prepare a custom proposal on WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Honeypot hidden input */}
            <input type="text" {...register("hp_field")} className="hidden" tabIndex={-1} autoComplete="off" />

            {/* Event Type */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                Event Type <span className="text-rose-700">*</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EVENT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setValue("eventType", opt)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer",
                      selectedEvent === opt
                        ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                        : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {errors.eventType && (
                <p className="text-xs text-rose-700">{errors.eventType.message}</p>
              )}
            </div>

            {/* Quantity and Target Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                  Estimated Quantity (Min 20) <span className="text-rose-700">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={20}
                    step={5}
                    {...register("quantity", { valueAsNumber: true })}
                    className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2.5 pl-10 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                  />
                  <Users className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
                {errors.quantity && (
                  <p className="text-xs text-rose-700">{errors.quantity.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                  Target Date (Optional)
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={minDate}
                    {...register("preferredDate")}
                    className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2.5 pl-10 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                  />
                  <Calendar className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Flavour Preference */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                Flavour Preference
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FLAVOUR_PRESETS.map((flv) => (
                  <button
                    key={flv}
                    type="button"
                    onClick={() => setValue("flavour", flv)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer",
                      selectedFlavour === flv
                        ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-xs"
                        : "bg-parchment-light text-cocoa-900 border-cocoa-900/15 hover:bg-cream-100"
                    )}
                  >
                    {flv}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Packaging / Details */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                Packaging or Customization (Optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Individual gift boxes, custom logo sticker, satin ribbon"
                  {...register("customization")}
                  className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2.5 pl-10 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 placeholder:text-cocoa-700/50"
                />
                <Sparkles className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                  Your Name / Org <span className="text-rose-700">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Priya / ACME Corp"
                    {...register("name")}
                    className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2.5 pl-10 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 placeholder:text-cocoa-700/50"
                  />
                  <User className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
                {errors.name && (
                  <p className="text-xs text-rose-700">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                  Contact Phone (WhatsApp) <span className="text-rose-700">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="e.g. 9150045343"
                    {...register("phone")}
                    className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2.5 pl-10 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 placeholder:text-cocoa-700/50"
                  />
                  <Phone className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
                {errors.phone && (
                  <p className="text-xs text-rose-700">{errors.phone.message}</p>
                )}
              </div>
            </div>

            {/* Additional Notes */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                Additional Notes (Optional)
              </label>
              <div className="relative">
                <textarea
                  rows={2}
                  placeholder="Any dietary constraints (eggless ratios), delivery venue, or budget target..."
                  {...register("additionalDetails")}
                  className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-2 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 placeholder:text-cocoa-700/50"
                />
                <MessageSquare className="w-4 h-4 text-cocoa-700 absolute right-3.5 bottom-3.5 opacity-40" />
              </div>
            </div>

            {/* Notice */}
            <p className="text-[11px] text-cocoa-700/80 bg-parchment-medium/40 p-2.5 rounded-xl border border-cocoa-900/10 leading-relaxed">
              💡 <strong>No online payment required:</strong> Submitting opens WhatsApp directly with this bulk requirement prefilled. We verify dates and share discounted tiered volume pricing.
            </p>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold uppercase tracking-wider text-white bg-[#25D366] hover:bg-[#20bd5a] active:bg-[#1caa51] transition-all shadow-soft cursor-pointer disabled:opacity-75 disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing WhatsApp Enquiry...</span>
                  </>
                ) : (
                  <span>Send Bulk Enquiry on WhatsApp &rarr;</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <WhatsAppFallbackModal
        isOpen={fallbackModal.isOpen}
        message={fallbackModal.message}
        url={fallbackModal.url}
        onClose={() => {
          setFallbackModal((s) => ({ ...s, isOpen: false }));
          onClose();
        }}
      />
    </>
  );
};
