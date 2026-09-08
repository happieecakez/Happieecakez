import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { RibbonBow } from "@/components/ui/BrandFlourishes";

interface AdminPlaceholderProps {
  title: string;
  phase: string;
  description: string;
  features: string[];
}

export default function AdminPlaceholder({
  title,
  phase,
  description,
  features,
}: AdminPlaceholderProps) {
  return (
    <div className="bg-cream-50 rounded-3xl p-8 sm:p-12 border border-cocoa-900/10 max-w-2xl mx-auto text-center space-y-6 shadow-soft">
      <div className="w-14 h-14 rounded-2xl bg-parchment-medium/50 text-cocoa-900 flex items-center justify-center mx-auto">
        <RibbonBow className="w-8 h-5 text-cocoa-900" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-100 border border-cocoa-900/10 text-[10px] font-bold uppercase tracking-wider text-cocoa-800">
          <Sparkles className="w-3 h-3 text-amber-600" />
          <span>Scheduled for {phase}</span>
        </div>
        <h2 className="font-serif text-2xl font-semibold text-cocoa-950">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-cocoa-800/80 max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      </div>

      <div className="bg-parchment-light/70 rounded-2xl p-5 border border-cocoa-900/10 text-left max-w-md mx-auto space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-cocoa-700">
          Upcoming Capabilities
        </div>
        <ul className="space-y-1.5 text-xs text-cocoa-900">
          {features.map((f, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cocoa-700 shrink-0" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-2">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-colors shadow-soft"
        >
          <span>Return to Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
