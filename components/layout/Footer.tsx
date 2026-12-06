"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CocoaPodBotanical } from "@/components/ui/BrandFlourishes";
import { BUSINESS_CONFIG } from "@/config/business";
import { siteSettings as fallbackSettings } from "@/data/settings";
import { SiteSettings } from "@/types/settings";

interface FooterProps {
  settings?: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const brandName = settings?.brandName || fallbackSettings.brandName || BUSINESS_CONFIG.name;
  const phone = settings?.phone || fallbackSettings.phone || BUSINESS_CONFIG.phone;
  const phoneDisplay = settings?.phoneDisplay || fallbackSettings.phoneDisplay || BUSINESS_CONFIG.phoneDisplay;
  const whatsappNumber = settings?.whatsappNumber || fallbackSettings.whatsappNumber || BUSINESS_CONFIG.phoneIntl;
  const email = settings?.email || BUSINESS_CONFIG.email;
  const location = settings?.address || BUSINESS_CONFIG.location;
  const instagramUrl = settings?.instagramUrl || fallbackSettings.instagramUrl || BUSINESS_CONFIG.instagramUrl;

  return (
    <footer className="relative bg-[#FFF7EF] text-[#42271F] overflow-hidden pt-12 pb-24 sm:pb-8 border-t border-[#E8D3C1]">
      {/* Subtle decorative cocoa leaf illustration near the right edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-6 top-8 opacity-30 text-[#8B6A58]"
      >
        <CocoaPodBotanical className="w-28 h-36" orientation="right" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Four-Column Desktop Layout, Two-Column Tablet, Single-Column Mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10">
          {/* Column 1 — Brand */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo variant="footer" asLink={true} />
              <span className="font-serif text-xl font-bold tracking-tight text-[#4B2117]">
                {brandName}
              </span>
            </div>

            <p className="text-sm text-[#42271F]/90 max-w-xs leading-relaxed">
              Artisan brownies, freshly baked with premium ingredients and a whole lot of happiness. ♡
            </p>

            {/* Social Media Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Happiee-Cakez on Instagram"
                  className="w-9 h-9 rounded-full border border-[#E8D3C1] bg-white/70 text-[#4B2117] hover:bg-[#4B2117] hover:text-[#FFF7EF] hover:border-[#4B2117] flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Happiee-Cakez on WhatsApp"
                className="w-9 h-9 rounded-full border border-[#E8D3C1] bg-white/70 text-[#4B2117] hover:bg-[#4B2117] hover:text-[#FFF7EF] hover:border-[#4B2117] flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="lg:col-span-2 lg:border-l lg:border-[#E8D3C1] lg:pl-8 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#4B2117]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#42271F]">
              <li>
                <Link href="/" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/brownies" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  Brownies
                </Link>
              </li>
              <li>
                <Link href="/customize" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  Customize
                </Link>
              </li>
              <li>
                <Link href="/offers" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — Explore */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#4B2117]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#42271F]">
              <li>
                <Link href="/about" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/faq" prefetch={true} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 — Get in Touch */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3 lg:pr-12">
            <h3 className="font-serif text-base font-semibold text-[#4B2117]">
              Get in Touch
            </h3>
            <ul className="space-y-2.5 text-sm text-[#42271F]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#4B2117] shrink-0" aria-hidden="true" />
                <a href={`tel:${phone}`} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
                  {phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#4B2117] shrink-0" aria-hidden="true" />
                <a href={`mailto:${email}`} className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors break-all">
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4B2117] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{location}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="pt-6 border-t border-[#E8D3C1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#42271F]/85 pr-16">
          <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>

          <nav aria-label="Footer Policies" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link href="/privacy-policy" className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-[#E8D3C1]">|</span>
            <Link href="/terms" className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true" className="text-[#E8D3C1]">|</span>
            <Link href="/faq" className="hover:text-[#4B2117] hover:underline underline-offset-4 transition-colors">
              FAQs
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};
