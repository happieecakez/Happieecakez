"use client";

import React, { useState } from "react";
import { User, Phone, MessageSquare, MessageCircle, AlertCircle, Loader2 } from "lucide-react";
import BoutiqueImage from "@/components/ui/BoutiqueImage";
import { WhatsAppFallbackModal } from "@/components/whatsapp/WhatsAppFallbackModal";
import {
  generateWhatsAppUrl,
  openWhatsApp,
  trackWhatsAppClick,
  submitEnquiryLead,
} from "@/lib/whatsapp/service";

export const LiveBrownieCustomizer: React.FC = () => {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fallbackModalState, setFallbackModalState] = useState<{
    isOpen: boolean;
    message: string;
    url: string;
  }>({
    isOpen: false,
    message: "",
    url: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanRequirements = requirements.trim();

    if (cleanName.length < 2) {
      setError("Please enter your name.");
      return;
    }

    if (cleanPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (cleanRequirements.length < 5) {
      setError("Please describe your custom brownie requirements.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    const whatsappMessage = [
      "Hi Happiee-Cakez!",
      "",
      "I would like to enquire about a custom brownie.",
      "",
      `Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      `Custom Brownie Idea: ${cleanRequirements}`,
      "",
      "Please share availability and pricing details.",
    ].join("\n");

    try {
      const url = generateWhatsAppUrl(whatsappMessage);

      trackWhatsAppClick("whatsapp_custom_click", {
        type: "custom",
        source: "customize_enquiry_form",
      });

      const leadPromise = submitEnquiryLead({
        customer_name: cleanName,
        phone: cleanPhone,
        enquiry_type: "custom",
        message: cleanRequirements,
        source_page: "customize",
      });

      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 600)
      );

      await Promise.race([leadPromise, timeoutPromise]);

      const { fallbackNeeded } = openWhatsApp(url);
      if (fallbackNeeded) {
        setFallbackModalState({
          isOpen: true,
          message: whatsappMessage,
          url,
        });
      }
    } catch (err) {
      console.error("[CustomEnquiryForm] Error launching WhatsApp:", err);
      const url = generateWhatsAppUrl(whatsappMessage);
      setFallbackModalState({
        isOpen: true,
        message: whatsappMessage,
        url,
      });
    } finally {
      setTimeout(() => setIsSubmitting(false), 600);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-7 lg:gap-10 items-center">
        {/* Left: Artisanal Brownie Photography */}
        <div className="md:col-span-6">
          <div className="relative aspect-[4/3] md:aspect-square rounded-3xl overflow-hidden shadow-boutique border border-cocoa-900/10 bg-cream-100">
            <BoutiqueImage
              src="/customizer/previews/classic-fudge-drizzle.jpg"
              alt="Artisanal dark chocolate brownie with glossy chocolate drizzle on parchment paper"
              fill
              priority
              containerClassName="w-full h-full"
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right: Simple Custom Brownie Enquiry Form */}
        <div className="md:col-span-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-3xl border border-cocoa-900/10 shadow-elevated p-6 sm:p-8 space-y-4"
          >
            {/* Customer Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="custom-enquiry-name"
                className="block text-xs font-semibold uppercase tracking-wider text-cocoa-800"
              >
                Customer Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-cocoa-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="custom-enquiry-name"
                  type="text"
                  required
                  maxLength={100}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-cocoa-900/15 bg-parchment-light/50 pl-11 pr-4 py-3 text-sm text-cocoa-950 placeholder:text-cocoa-700/45 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label
                htmlFor="custom-enquiry-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-cocoa-800"
              >
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-cocoa-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="custom-enquiry-phone"
                  type="tel"
                  required
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full rounded-xl border border-cocoa-900/15 bg-parchment-light/50 pl-11 pr-4 py-3 text-sm text-cocoa-950 placeholder:text-cocoa-700/45 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                />
              </div>
            </div>

            {/* Custom Brownie Requirements */}
            <div className="space-y-1.5">
              <label
                htmlFor="custom-enquiry-requirements"
                className="block text-xs font-semibold uppercase tracking-wider text-cocoa-800"
              >
                Custom Brownie Requirements
              </label>
              <div className="relative">
                <MessageSquare className="w-4 h-4 text-cocoa-500 absolute left-4 top-3.5 pointer-events-none" />
                <textarea
                  id="custom-enquiry-requirements"
                  rows={5}
                  required
                  maxLength={1500}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Tell us your custom brownie idea... (e.g., flavour, shape, occasion, quantity, etc.)"
                  className="w-full resize-none rounded-xl border border-cocoa-900/15 bg-parchment-light/50 pl-11 pr-4 py-3 text-sm text-cocoa-950 placeholder:text-cocoa-700/45 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-blush-50 border border-blush-200 px-3.5 py-2.5 text-xs text-rose-800"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Primary Green WhatsApp CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] active:bg-[#1caa51] text-white font-semibold text-base py-3.5 px-6 shadow-soft hover:shadow-elevated transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <MessageCircle className="w-5 h-5 fill-current" />
              )}
              <span>{isSubmitting ? "Opening WhatsApp..." : "Enquire on WhatsApp"}</span>
            </button>
          </form>
        </div>
      </div>

      <WhatsAppFallbackModal
        isOpen={fallbackModalState.isOpen}
        onClose={() => setFallbackModalState((prev) => ({ ...prev, isOpen: false }))}
        message={fallbackModalState.message}
        url={fallbackModalState.url}
      />
    </>
  );
};
