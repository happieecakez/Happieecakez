"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Phone, Clock, Heart } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { CocoaPodBotanical } from "@/components/ui/BrandFlourishes";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { siteSettings as fallbackSettings } from "@/data/settings";
import { SiteSettings } from "@/types/settings";

interface FooterProps {
  settings?: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  const brandName = settings?.brandName || fallbackSettings.brandName;
  const tagline = settings?.tagline || fallbackSettings.tagline;
  const phone = settings?.phone || fallbackSettings.phone;
  const phoneDisplay = settings?.phoneDisplay || fallbackSettings.phoneDisplay;
  const instagramUrl = settings?.instagramUrl || fallbackSettings.instagramUrl;
  const instagramHandle = settings?.instagramHandle || fallbackSettings.instagramHandle;
  const operatingHours = settings?.operatingHours || fallbackSettings.operatingHours;
  const preorderNotice = settings?.preorderNotice || fallbackSettings.preorderNotice;

  return (
    <footer className="relative bg-cocoa-950 text-cream-100 overflow-hidden pt-16 pb-12 border-t-4 border-cocoa-900">
      {/* Background cocoa pod watermark */}
      <div className="absolute right-0 bottom-0 pointer-events-none opacity-10">
        <CocoaPodBotanical className="w-80 h-96 text-cream-100" orientation="right" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-cream-200/15">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo variant="footer" asLink={true} />
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-tight text-cream-50">
                  {brandName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-cream-300/80 font-medium">
                  &ldquo;{tagline}&rdquo;
                </span>
              </div>
            </div>
            <p className="text-sm text-cream-200/70 max-w-sm leading-relaxed">
              Handmade boutique brownies, custom numbers & letters, and small-batch chocolate creations crafted for all your cherished moments.
            </p>
            <div className="pt-2">
              <WhatsAppButton size="sm" variant="primary">
                Enquire on WhatsApp
              </WhatsAppButton>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-lg text-cream-100 tracking-wide">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-cream-200/70">
              <li>
                <Link href="/" prefetch={true} className="hover:text-cream-50 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/brownies" prefetch={true} className="hover:text-cream-50 transition-colors">
                  Brownies & Flavours
                </Link>
              </li>
              <li>
                <Link href="/customize" prefetch={true} className="hover:text-cream-50 transition-colors">
                  Custom & Pre-orders
                </Link>
              </li>
              <li>
                <Link href="/about" prefetch={true} className="hover:text-cream-50 transition-colors">
                  Our Story & Craft
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-cream-50 transition-colors">
                  Contact & Timings
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials Column */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-serif text-lg text-cream-100 tracking-wide">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-sm text-cream-200/80">
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blush-300 shrink-0" />
                <a
                  href={`tel:${phone}`}
                  className="hover:text-cream-50 transition-colors"
                >
                  {phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Instagram className="w-4 h-4 text-blush-300 shrink-0" />
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cream-50 transition-colors"
                >
                  {instagramHandle}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-blush-300 shrink-0 mt-0.5" />
                <span>{operatingHours}</span>
              </li>
            </ul>
            <div className="bg-cocoa-900/60 border border-cream-200/10 rounded-lg p-3 text-xs text-cream-300/70">
              {preorderNotice}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-cream-300/50 gap-4">
          <p>
            &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5">
            <span>Freshly baked with pure chocolate & small-batch care</span>
            <Heart className="w-3.5 h-3.5 text-blush-400 inline fill-blush-400/20" />
          </p>
        </div>
      </div>
    </footer>
  );
};
