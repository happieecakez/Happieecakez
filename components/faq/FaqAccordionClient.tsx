"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqCategory {
  category: string;
  items: FaqItem[];
}

interface FaqAccordionClientProps {
  categories: FaqCategory[];
}

export const FaqAccordionClient: React.FC<FaqAccordionClientProps> = ({
  categories,
}) => {
  const [openId, setOpenId] = useState<string | null>(
    categories[0]?.items[0]?.id || null
  );

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-8">
      {categories.map((group) => (
        <section
          key={group.category}
          aria-labelledby={`faq-cat-${group.category.toLowerCase().replace(/\s+/g, "-")}`}
          className="bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8] shadow-soft p-6 sm:p-8 space-y-4"
        >
          <h2
            id={`faq-cat-${group.category.toLowerCase().replace(/\s+/g, "-")}`}
            className="font-serif text-xl sm:text-2xl text-[#4B2419] font-semibold pb-2 border-b border-[#F6DDC8]"
          >
            {group.category}
          </h2>

          <div className="divide-y divide-[#F6DDC8]/70">
            {group.items.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const btnId = `faq-btn-${item.id}`;

              return (
                <div key={item.id} className="py-3 first:pt-1 last:pb-1">
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full flex items-center justify-between gap-4 text-left py-2 font-sans text-sm sm:text-base font-semibold text-[#321B15] hover:text-[#4B2419] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B2419] rounded-lg cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "w-4 h-4 text-[#8B452C] shrink-0 transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className="pt-1 pb-2 pr-6 font-sans text-sm text-[#321B15]/85 leading-relaxed animate-hc-fade-down"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
