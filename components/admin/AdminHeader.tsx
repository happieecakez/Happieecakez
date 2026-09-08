"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Plus, ExternalLink } from "lucide-react";

interface AdminHeaderProps {
  onOpenMobile: () => void;
}

const PAGE_TITLES: Record<string, { title: string; subtitle?: string }> = {
  "/admin": {
    title: "Dashboard Overview",
    subtitle: "Bakery performance, products, and customer enquiries",
  },
  "/admin/products": {
    title: "Brownie Catalogue",
    subtitle: "Manage flavours, prices, weights, and showcase status",
  },
  "/admin/products/new": {
    title: "Add New Brownie",
    subtitle: "Create a new handcrafted brownie listing",
  },
  "/admin/categories": {
    title: "Categories",
    subtitle: "Organize brownies into distinct customer collections",
  },
  "/admin/enquiries": {
    title: "WhatsApp Enquiries CRM",
    subtitle: "Review incoming customer orders and update fulfilment status",
  },
  "/admin/offers": {
    title: "Seasonal Offers & Banners",
    subtitle: "Scheduled for Phase 7: Promotions & Gifting Banners",
  },
  "/admin/customization": {
    title: "Custom Brownie Builder CMS",
    subtitle: "Scheduled for Phase 7: Add-on pricing & letter toppings",
  },
  "/admin/settings": {
    title: "Site Settings & SEO",
    subtitle: "Scheduled for Phase 8: Business hours, SEO tags & store contacts",
  },
};

export default function AdminHeader({ onOpenMobile }: AdminHeaderProps) {
  const pathname = usePathname();

  // Find matching title config or default
  let pageInfo = PAGE_TITLES[pathname];
  if (!pageInfo) {
    if (pathname.startsWith("/admin/products/")) {
      pageInfo = {
        title: "Edit Brownie Listing",
        subtitle: "Update product details, pricing, and availability",
      };
    } else if (pathname.startsWith("/admin/enquiries/")) {
      pageInfo = {
        title: "Enquiry Details",
        subtitle: "Customer enquiry breakdown and direct WhatsApp follow-up",
      };
    } else {
      pageInfo = {
        title: "Admin Portal",
        subtitle: "Happiee-Cakez Boutique Management",
      };
    }
  }

  return (
    <header className="h-20 bg-cream-50/90 backdrop-blur-md border-b border-cocoa-900/10 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="md:hidden p-2 rounded-xl bg-parchment-medium/50 text-cocoa-900 hover:bg-parchment-medium transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="font-serif text-lg sm:text-xl font-semibold text-cocoa-950 tracking-tight leading-tight">
            {pageInfo.title}
          </h1>
          {pageInfo.subtitle && (
            <p className="hidden sm:block text-xs text-cocoa-700/80 mt-0.5">
              {pageInfo.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 active:bg-cocoa-950 transition-all shadow-soft"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Brownie</span>
          <span className="sm:hidden">New</span>
        </Link>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-medium text-cocoa-800 bg-parchment-medium/40 hover:bg-parchment-medium/70 border border-cocoa-900/10 transition-colors"
          title="Open live storefront in new tab"
        >
          <span>Live Shop</span>
          <ExternalLink className="w-3 h-3 text-cocoa-600" />
        </a>
      </div>
    </header>
  );
}
