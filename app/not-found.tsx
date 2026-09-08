import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { BrandSparkle } from "@/components/ui/BrandFlourishes";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Cookie, Sparkles, Home } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found | Happiee-Cakez",
  description: "Looks like this brownie went missing. Return to Happiee-Cakez handmade brownies.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-parchment-light py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full text-center space-y-8 bg-cream-50 p-8 sm:p-12 rounded-3xl border-2 border-cocoa-900/10 shadow-boutique">
        {/* Brand flourish top emblem */}
        <div className="flex flex-col items-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-cream-200/80 border border-cocoa-900/15 flex items-center justify-center text-cocoa-900 shadow-inner">
            <Cookie className="w-8 h-8 text-cocoa-800 animate-pulse" />
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-cocoa-700/80">
            <BrandSparkle className="w-3 h-3 text-cocoa-700/60" />
            <span>404 — Recipe Not Found</span>
            <BrandSparkle className="w-3 h-3 text-cocoa-700/60" />
          </div>
        </div>

        {/* Narrative & Heading */}
        <div className="space-y-3">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-cocoa-950 font-normal tracking-tight leading-tight">
            Looks like this brownie went missing.
          </h1>
          <OrnamentalDivider className="my-2" />
          <p className="text-cocoa-800/85 text-base sm:text-lg leading-relaxed max-w-md mx-auto">
            The confection or page you are looking for isn&apos;t here. It might have been savoured already or the oven timer ran out. Let&apos;s get you back to something freshly baked.
          </p>
        </div>

        {/* Quick Recovery Actions */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/brownies"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 transition-colors text-sm font-medium shadow-soft"
            >
              <Cookie className="w-4 h-4" />
              <span>Browse Brownies</span>
            </Link>
            <Link
              href="/customize"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-cream-200 border border-cocoa-900/15 text-cocoa-950 hover:bg-cream-300 transition-colors text-sm font-medium"
            >
              <Sparkles className="w-4 h-4 text-blush-600" />
              <span>Customize a Brownie</span>
            </Link>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs text-cocoa-700 pt-2 border-t border-cocoa-900/10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 hover:text-cocoa-950 transition-colors font-medium"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <span>•</span>
            <WhatsAppButton variant="subtle" size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
