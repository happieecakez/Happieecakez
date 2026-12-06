"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";
import { SiteSettings } from "@/types/settings";

interface NavLink {
  label: string;
  href: string;
}

const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Brownies", href: "/brownies" },
  { label: "Customize", href: "/customize" },
  { label: "Offers", href: "/offers" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

interface NavbarProps {
  settings?: SiteSettings;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 20;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-shadow duration-200 w-full py-3",
        isScrolled
          ? "bg-[#FBF9F5]/95 shadow-soft border-b border-cocoa-900/10"
          : "bg-[#FBF9F5] border-b border-cocoa-900/5"
      )}
    >
      <nav
        aria-label="Main Navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4"
      >
        {/* Official Brand Logo with Tagline */}
        <BrandLogo variant="navbar" showTagline={true} />

        {/* Desktop Navigation Links (lg+ to prevent 768px tablet overflow) */}
        <div className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={cn(
                  "text-sm font-medium tracking-wide transition-colors relative py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-700 rounded-sm whitespace-nowrap",
                  isActive
                    ? "text-cocoa-950 font-semibold"
                    : "text-cocoa-800/80 hover:text-cocoa-950"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cocoa-900 rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop WhatsApp Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <WhatsAppButton size="sm" variant="secondary">
            Enquire on WhatsApp
          </WhatsAppButton>
        </div>

        {/* Mobile / Tablet Hamburger Button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-cocoa-900 hover:bg-cream-200/50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-700"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-cocoa-900/10 bg-[#FBF9F5] px-6 py-6 space-y-4 shadow-elevated animate-hc-fade-down">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={cn(
                    "text-base font-medium py-2.5 px-3.5 rounded-xl transition-colors",
                    isActive
                      ? "bg-cream-200/80 text-cocoa-950 font-semibold"
                      : "text-cocoa-800 hover:bg-cream-100"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-cocoa-900/10 flex flex-col gap-3">
            <WhatsAppButton size="md" variant="primary" className="w-full justify-center">
              Enquire on WhatsApp
            </WhatsAppButton>
            <p className="text-center text-xs text-cocoa-700/70 font-serif italic">
              &ldquo;Your daily dose of happiness&rdquo;
            </p>
          </div>
        </div>
      )}
    </header>
  );
};
