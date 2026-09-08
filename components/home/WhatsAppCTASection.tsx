import React from "react";
import { Clock, Sparkles } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { RibbonBow, CocoaPodBotanical } from "@/components/ui/BrandFlourishes";
import { WhatsAppCTASectionData } from "@/types/homepage";

interface WhatsAppCTASectionProps {
  data?: WhatsAppCTASectionData;
}

export const WhatsAppCTASection: React.FC<WhatsAppCTASectionProps> = ({ data }) => {
  const badgeText = data?.badgeText || "Direct Kitchen Enquiries & Custom Orders";
  const title = data?.title || "Have Something Special in Mind?";
  const description =
    data?.description ||
    "Tell us what you're craving and we'll help you create it.";
  const ctaText = data?.ctaText || "Chat on WhatsApp";

  return (
    <section className="py-20 md:py-28 bg-cocoa-900 text-cream-50 relative overflow-hidden">
      {/* Background cocoa pod line art */}
      <div className="absolute -left-10 top-0 pointer-events-none opacity-10">
        <CocoaPodBotanical className="w-64 h-80 text-cream-200" orientation="left" />
      </div>
      <div className="absolute -right-10 bottom-0 pointer-events-none opacity-10">
        <CocoaPodBotanical className="w-64 h-80 text-cream-200" orientation="right" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        <RibbonBow className="w-12 h-6 text-cream-200/90 mx-auto" />

        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-blush-300 font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          {badgeText}
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cream-50 font-normal tracking-tight leading-tight">
          {title}
        </h2>

        <p className="text-cream-200/80 text-base sm:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
          {description}
        </p>

        {/* Primary CTA: Chat on WhatsApp */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <WhatsAppButton
            size="lg"
            variant="primary"
            sourcePage="homepage_cta_section"
            className="w-full sm:w-auto text-base px-8 py-4"
          >
            {ctaText}
          </WhatsAppButton>
        </div>

        {/* Reassurance pills */}
        <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-cream-300/70">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blush-300" />
            Quick response during pre-order hours (10 AM - 8 PM)
          </span>
          <span>•</span>
          <span>No account or signup needed</span>
          <span>•</span>
          <span>Manual order confirmation</span>
        </div>
      </div>
    </section>
  );
};
