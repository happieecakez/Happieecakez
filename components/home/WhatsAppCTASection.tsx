"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Heart, Mail } from "lucide-react";
import { WhatsAppCTASectionData } from "@/types/homepage";

interface WhatsAppCTASectionProps {
  data?: WhatsAppCTASectionData;
}

export const WhatsAppCTASection: React.FC<WhatsAppCTASectionProps> = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          enquiry_type: "general",
          message: "Sweet Updates / Newsletter subscription",
          source_page: "homepage_updates",
        }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section
      aria-label="Newsletter Updates"
      className="relative bg-[#2B140C] text-white pt-16 pb-24 md:pt-20 md:pb-28 bg-no-repeat bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: "url('/images/backgrounds/footer-background.jpg')" }}
    >
      {/* Rich chocolate-brown overlay keeping edge brownies & cookies visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(36,16,10,0.82)_35%,rgba(36,16,10,0.45)_100%)]"
      />

      <div className="max-w-xl mx-auto px-4 sm:px-6 text-center relative z-10 space-y-3">
        <p className="font-script text-[26px] sm:text-[32px] text-cream-200 leading-none">
          Fresh from our oven
        </p>

        <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white inline-flex items-center justify-center gap-2.5 tracking-tight">
          <span>Get Sweet Updates</span>
          <Heart className="w-5 h-5 text-cream-100/90 shrink-0" />
        </h2>

        <p className="text-sm sm:text-base text-cream-100/90 leading-relaxed max-w-md mx-auto">
          Be the first to know about new flavours, special offers and seasonal treats.
        </p>

        {status === "success" ? (
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/15 border border-white/25 text-white text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>Thank you! You&apos;re on the list for fresh batch updates.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-3 max-w-md mx-auto w-full">
            <div className="flex items-center bg-white rounded-full p-1.5 pl-4 shadow-elevated border border-white/20 focus-within:ring-2 focus-within:ring-cream-200 transition-all">
              <Mail className="w-4 h-4 text-[#6B4A3E] shrink-0 mr-2.5" aria-hidden="true" />
              <label htmlFor="sweet-updates-email" className="sr-only">
                Email address
              </label>
              <input
                id="sweet-updates-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="Enter your email"
                className="flex-1 bg-transparent py-2 text-sm text-[#42271F] placeholder:text-[#6B4A3E]/60 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                disabled={status === "submitting"}
                aria-label="Subscribe for updates"
                className="w-10 h-10 rounded-full bg-[#3D1A11] hover:bg-[#2A110B] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-60"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {status === "error" && (
              <p className="text-xs text-blush-200 mt-2">
                Please enter a valid email address.
              </p>
            )}
          </form>
        )}
      </div>

      {/* Subtle curved wave transitioning cleanly into the solid #FFF7EF Footer */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-none">
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          className="w-full h-7 sm:h-10 text-[#FFF7EF]"
          preserveAspectRatio="none"
        >
          <path
            d="M0 24C360 48 720 0 1080 24C1260 36 1365 34 1440 22V48H0V24Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
};
