"use client";

import React, { useState } from "react";
import {
  Save,
  Check,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Building2,
  Phone,
  Clock,
  Globe,
  ExternalLink,
} from "lucide-react";
import { SiteSettings } from "@/types/settings";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface SettingsClientProps {
  initialSettings: SiteSettings;
}

export default function SettingsClient({ initialSettings }: SettingsClientProps) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Media picker modal
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerField, setPickerField] = useState<"logo" | "mobileLogo" | "favicon">("logo");

  const openPicker = (field: "logo" | "mobileLogo" | "favicon") => {
    setPickerField(field);
    setPickerOpen(true);
  };

  const handleMediaSelect = (media: { url: string; altText: string; title: string }) => {
    if (pickerField === "logo") {
      setSettings((prev) => ({ ...prev, logoUrl: media.url }));
    } else if (pickerField === "mobileLogo") {
      setSettings((prev) => ({ ...prev, mobileLogoUrl: media.url }));
    } else if (pickerField === "favicon") {
      setSettings((prev) => ({ ...prev, faviconUrl: media.url }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(data.message || "Failed to save settings.");
      }
    } catch (err) {
      console.error("Failed to update settings", err);
      setSaveError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-cocoa-950">
            Site Settings & SEO
          </h1>
          <p className="text-xs sm:text-sm text-cocoa-700 mt-1">
            Manage bakery brand identity, logos, contact information, hours, and global search metadata.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-cocoa-800 bg-cream-100 hover:bg-cream-200/80 transition-colors border border-cocoa-900/10"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </a>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 transition-colors shadow-soft text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saveSuccess ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Save className="w-4 h-4 text-cream-200" />
            )}
            <span>{saving ? "Saving..." : saveSuccess ? "Saved!" : "Save Settings"}</span>
          </button>
        </div>
      </div>

      {saveError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>Site settings saved successfully. Changes are now live.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Brand Profile & Logos */}
        <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-3">
            <Building2 className="w-4 h-4 text-cocoa-800" />
            <h3 className="font-serif text-base font-semibold text-cocoa-950">Brand & Logos</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
              />
            </div>

            {/* Primary Logo */}
            <div className="pt-2 border-t border-cocoa-900/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-cocoa-900">Primary Brand Logo</label>
                <button
                  type="button"
                  onClick={() => openPicker("logo")}
                  className="text-xs text-caramel-600 hover:text-caramel-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Choose from Library</span>
                </button>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="url"
                  placeholder="https://... or select from library"
                  value={settings.logoUrl || ""}
                  onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                />
                {settings.logoUrl && (
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-cocoa-900/10 bg-cream-100 shrink-0">
                    <BoutiqueImage src={settings.logoUrl} alt="Logo" fill className="object-contain p-1" />
                  </div>
                )}
              </div>
              <p className="text-[10px] text-cocoa-600">If left empty, the site renders the classic typographic flourish brandmark.</p>
            </div>

            {/* Mobile Logo */}
            <div className="pt-2 border-t border-cocoa-900/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-cocoa-900">Mobile Compact Logo (Optional)</label>
                <button
                  type="button"
                  onClick={() => openPicker("mobileLogo")}
                  className="text-xs text-caramel-600 hover:text-caramel-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Choose from Library</span>
                </button>
              </div>
              <input
                type="url"
                placeholder="Optional compact icon logo"
                value={settings.mobileLogoUrl || ""}
                onChange={(e) => setSettings({ ...settings, mobileLogoUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Card 2: WhatsApp & Direct Contact */}
        <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-3">
            <Phone className="w-4 h-4 text-cocoa-800" />
            <h3 className="font-serif text-base font-semibold text-cocoa-950">Direct Contact & Channels</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                WhatsApp Business Number (digits only, e.g. 9150045343)
              </label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                Display Phone Number (e.g. +91 91500 45343)
              </label>
              <input
                type="text"
                value={settings.phoneDisplay}
                onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })}
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Support Email</label>
              <input
                type="email"
                value={settings.email || ""}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">Instagram Handle</label>
                <input
                  type="text"
                  value={settings.instagramHandle}
                  onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={settings.instagramUrl}
                  onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Kitchen Timings & Address */}
        <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-3">
            <Clock className="w-4 h-4 text-cocoa-800" />
            <h3 className="font-serif text-base font-semibold text-cocoa-950">Timings & Bakery Policies</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Operating / Kitchen Hours</label>
              <input
                type="text"
                value={settings.operatingHours}
                onChange={(e) => setSettings({ ...settings, operatingHours: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Bakery Address / Location</label>
              <input
                type="text"
                value={settings.address || ""}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Pre-order Notice Text</label>
              <textarea
                rows={2}
                value={settings.preorderNotice}
                onChange={(e) => setSettings({ ...settings, preorderNotice: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Delivery / Handcrafted Note</label>
              <input
                type="text"
                value={settings.locationNote}
                onChange={(e) => setSettings({ ...settings, locationNote: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
              />
            </div>
          </div>
        </div>

        {/* Card 4: Global SEO & Search Metadata */}
        <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-3">
            <Globe className="w-4 h-4 text-cocoa-800" />
            <h3 className="font-serif text-base font-semibold text-cocoa-950">Global SEO & Social</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Global Meta Title</label>
              <input
                type="text"
                value={settings.seoTitle || ""}
                onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                placeholder="Happiee-Cakez | Handmade Brownies & Custom Brownies"
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cocoa-900 mb-1">Global Meta Description</label>
              <textarea
                rows={4}
                value={settings.seoDescription || ""}
                onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                placeholder="Artisanal handcrafted brownies baked fresh in small batches..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 leading-relaxed"
              />
            </div>

            {/* Google Search Snippet Preview */}
            <div className="pt-2 border-t border-cocoa-900/10">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-cocoa-600 mb-1.5">
                Google Search Result Preview
              </label>
              <div className="p-3 bg-white rounded-xl border border-gray-200 text-left space-y-1">
                <div className="text-[11px] text-gray-600 truncate">https://happiee-cakez.com</div>
                <div className="text-xs font-medium text-blue-700 truncate hover:underline cursor-pointer">
                  {settings.seoTitle || "Happiee-Cakez | Handmade Brownies & Custom Brownies"}
                </div>
                <div className="text-[11px] text-gray-700 line-clamp-2">
                  {settings.seoDescription || "Discover handcrafted artisan brownies baked fresh in small batches..."}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        defaultCategory="branding"
        title={pickerField === "logo" ? "Choose Brand Logo" : pickerField === "mobileLogo" ? "Choose Mobile Logo" : "Choose Favicon"}
        onSelect={handleMediaSelect}
      />
    </form>
  );
}
