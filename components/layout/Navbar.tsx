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
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300 w-full",
        isScrolled
          ? "bg-parchment-light/95 backdrop-blur-md shadow-soft border-b border-cocoa-900/10 py-2.5"
          : "bg-parchment-light/80 backdrop-blur-sm border-b border-cocoa-900/5 py-3.5"
      )}
    >
      <nav
        aria-label="Main Navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between"
      >
        {/* Official Brand Logo with Tagline */}
        <BrandLogo variant="navbar" showTagline={true} />

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={cn(
                  "text-sm font-medium tracking-wide transition-colors relative py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-700 rounded-sm",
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
        <div className="hidden sm:flex items-center gap-4">
          <WhatsAppButton size="sm">
            Enquire on WhatsApp
          </WhatsAppButton>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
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

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-cocoa-900/10 bg-parchment-light px-6 py-6 space-y-4 shadow-elevated animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-3">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={cn(
                    "text-base font-medium py-2 px-3 rounded-lg transition-colors",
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
            <WhatsAppButton size="md" className="w-full justify-center">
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
