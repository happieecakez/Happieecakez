import React from "react";
import { Cake, Gift, PartyPopper, Briefcase } from "lucide-react";
import { OccasionsSectionData } from "@/types/homepage";

interface OccasionsSectionProps {
  data?: OccasionsSectionData;
}

const DEFAULT_HIGHLIGHTS = [
  {
    title: "Birthdays",
    subtitle: "Make it extra special",
    icon: Cake,
  },
  {
    title: "Gifting",
    subtitle: "A sweet surprise",
    icon: Gift,
  },
  {
    title: "Events",
    subtitle: "Bulk & custom orders",
    icon: PartyPopper,
  },
  {
    title: "Corporate",
    subtitle: "Branded brownie boxes",
    icon: Briefcase,
  },
];

export const OccasionsSection: React.FC<OccasionsSectionProps> = () => {
  return (
    <section className="py-12 md:py-16 bg-[#FBF9F5] border-b border-cocoa-900/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {DEFAULT_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col items-center text-center space-y-2.5 p-4 rounded-2xl hover:bg-white/70 transition-colors"
              >
                <div className="w-11 h-11 rounded-full border border-cocoa-900/15 bg-white flex items-center justify-center text-cocoa-800 shadow-xs">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-base sm:text-lg font-semibold text-cocoa-950">
                  {item.title}
                </h3>
                <p className="text-xs text-cocoa-700/80">{item.subtitle}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
