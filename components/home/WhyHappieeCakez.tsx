import React from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Heart, Sparkles, Feather, Gift, Layers } from "lucide-react";
import { WhyUsSectionData } from "@/types/homepage";

const ICON_MAP = [Feather, Sparkles, Heart, Gift, Layers];

interface WhyHappieeCakezProps {
  data?: WhyUsSectionData;
}

export const WhyHappieeCakez: React.FC<WhyHappieeCakezProps> = ({ data }) => {
  const eyebrow = data?.eyebrow ?? "Our Commitment";
  const title = data?.title ?? "Little Things That Make Brownies Better.";
  const description =
    data?.description ??
    "We focus on what matters: pure ingredients, patient baking, and heartfelt craftsmanship for every celebration.";

  const items = data?.items?.length
    ? data.items.filter((it) => it.active !== false)
    : [
        {
          id: "val-1",
          title: "Handcrafted",
          subtitle: "Small-batch baking",
          description:
            "Every tray is baked by hand with genuine couverture chocolate and attentive care, ensuring an authentic dense crumb.",
        },
        {
          id: "val-2",
          title: "Custom Creations",
          subtitle: "Letters, numbers & slabs",
          description:
            "Personalized celebration shapes and custom weights crafted specifically for birthdays, anniversaries, and milestones.",
        },
        {
          id: "val-3",
          title: "Eggless Option",
          subtitle: "Full fudginess, 100% eggless",
          description:
            "We craft our recipes so you can enjoy the same rich cocoa depth, crackly crust, and melt-in-mouth fudginess without eggs.",
        },
        {
          id: "val-4",
          title: "Made for Gifting",
          subtitle: "Artisanal packaging",
          description:
            "Thoughtfully curated assorted boxes and celebratory slabs wrapped to deliver genuine joy right from the first glance.",
        },
        {
          id: "val-5",
          title: "Custom Flavours on Pre-order",
          subtitle: "Your chocolate preference",
          description:
            "From delicate roasted nuts and Lotus Biscoff to molten lava cores, we happily accommodate custom flavor pairings on pre-order.",
        },
      ];

  return (
    <section className="py-16 md:py-24 bg-parchment-light border-b border-cocoa-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 md:grid-cols-5 gap-8 relative">
          {items.map((v, idx) => {
            const IconComponent = ICON_MAP[idx % ICON_MAP.length];
            return (
              <div
                key={v.id || idx}
                className="flex flex-col items-center text-center space-y-3 relative group"
              >
                <div className="w-12 h-12 rounded-full bg-cream-200/70 border border-cocoa-900/10 flex items-center justify-center text-cocoa-900 group-hover:bg-cream-300 transition-colors">
                  <IconComponent className="w-5 h-5 text-cocoa-800" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-serif text-lg text-cocoa-950 font-normal">
                    {v.title}
                  </h3>
                  {v.subtitle && (
                    <p className="text-[11px] uppercase tracking-widest text-cocoa-700/70 font-medium">
                      {v.subtitle}
                    </p>
                  )}
                </div>

                <p className="text-xs text-cocoa-800/80 leading-relaxed max-w-xs">
                  {v.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
