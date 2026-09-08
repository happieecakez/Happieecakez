"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  MessageSquareText,
  Sparkles,
  Sliders,
  Settings,
  ExternalLink,
  LogOut,
  Loader2,
  X,
  LayoutTemplate,
  FileImage,
  Globe,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AdminSidebarProps {
  onCloseMobile?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  phaseNote?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Brownies",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderTree,
  },
  {
    label: "Customization CMS",
    href: "/admin/customization",
    icon: Sliders,
  },
  {
    label: "Offers & Promos",
    href: "/admin/offers",
    icon: Sparkles,
  },
  {
    label: "Enquiries CRM",
    href: "/admin/enquiries",
    icon: MessageSquareText,
  },
  {
    label: "Homepage CMS",
    href: "/admin/homepage",
    icon: LayoutTemplate,
  },
  {
    label: "Media Library",
    href: "/admin/media",
    icon: FileImage,
  },
  {
    label: "SEO Management",
    href: "/admin/seo",
    icon: Globe,
  },
  {
    label: "Site Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminSidebar({ onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      router.push("/admin/login");
      router.refresh();
    } catch {
      router.push("/admin/login");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="w-64 bg-cream-50 border-r border-cocoa-900/10 flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-cocoa-900/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo variant="icon" asLink={false} />
          <div>
            <div className="font-serif text-base font-semibold text-cocoa-950 tracking-tight leading-tight">
              Happiee-Cakez
            </div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-cocoa-700/80">
              Bakery Admin
            </div>
          </div>
        </div>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg hover:bg-cocoa-900/5 text-cocoa-700"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-cocoa-700/60">
          Management
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? "bg-cocoa-900 text-cream-50 shadow-soft"
                  : "text-cocoa-900 hover:bg-parchment-medium/40 hover:text-cocoa-950"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? "text-cream-200" : "text-cocoa-700 group-hover:text-cocoa-900"
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isActive
                      ? "bg-cream-100/20 text-cream-100"
                      : "bg-parchment-medium/60 text-cocoa-700 border border-cocoa-900/10"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-cocoa-900/10 space-y-1 bg-parchment-light/40">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-cocoa-800 hover:text-cocoa-950 hover:bg-cream-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-cocoa-600" />
            <span>View Live Shop</span>
          </span>
          <span className="text-[10px] text-cocoa-600 font-mono">Public</span>
        </a>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-800 hover:bg-rose-50 hover:text-rose-900 transition-colors cursor-pointer disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5" />
          )}
          <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </aside>
  );
}
