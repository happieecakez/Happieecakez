"use client";

import React, { useState } from "react";
import {
  Save,
  RotateCcw,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Check,
  AlertCircle,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { HomepageData } from "@/types/homepage";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface HomepageCMSClientProps {
  initialData: HomepageData;
}

type SectionKey =
  | "hero"
  | "signature"
  | "collection"
  | "customization"
  | "occasions"
  | "whyUs"
  | "story"
  | "offer"
  | "instagram"
  | "whatsappCta";

interface SectionMeta {
  key: SectionKey;
  label: string;
  badge?: string;
  description: string;
}

const SECTIONS: SectionMeta[] = [
  { key: "hero", label: "1. Hero Banner", description: "First impression, main headline, call-to-actions, and boutique banner" },
  { key: "signature", label: "2. Signature Brownies", description: "Showcase bestselling house specialties" },
  { key: "collection", label: "3. Collection & Flavours", description: "Overview of brownie flavours and categories" },
  { key: "customization", label: "4. Custom Builder Feature", description: "Spotlight the interactive letter & number slab builder" },
  { key: "occasions", label: "5. Occasions & Gifting", description: "Cards for birthdays, anniversaries, corporate, and care gifting" },
  { key: "whyUs", label: "6. Why Happiee-Cakez", description: "Bakery craft USPs, couverture guarantee, and eggless option" },
  { key: "story", label: "7. Brand Story", description: "The bakery philosophy, craft heritage, and kitchen image" },
  { key: "offer", label: "8. Offers & Promotions", description: "Phase 7 promo integration with banner & WhatsApp deal" },
  { key: "instagram", label: "9. Instagram Showcase", description: "Visual social gallery with 4-6 bakery images" },
  { key: "whatsappCta", label: "10. WhatsApp Closing CTA", description: "Direct kitchen chat banner at the bottom of the homepage" },
];

export default function HomepageCMSClient({ initialData }: HomepageCMSClientProps) {
  const [data, setData] = useState<HomepageData>(initialData);
  const [activeTab, setActiveTab] = useState<SectionKey>("hero");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Media Picker state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<string | null>(null);

  // Helper to open media picker with target path
  const openMediaPicker = (targetPath: string) => {
    setPickerTarget(targetPath);
    setPickerOpen(true);
  };

  const handleMediaSelect = (media: { url: string; altText: string; title: string }) => {
    if (!pickerTarget) return;

    if (pickerTarget === "hero.image") {
      setData((prev) => ({
        ...prev,
        hero: { ...prev.hero, image: media.url, imageAlt: media.altText || prev.hero.imageAlt },
      }));
    } else if (pickerTarget === "customization.image") {
      setData((prev) => ({
        ...prev,
        customization: { ...prev.customization, image: media.url, imageAlt: media.altText || prev.customization.imageAlt },
      }));
    } else if (pickerTarget === "story.image") {
      setData((prev) => ({
        ...prev,
        story: { ...prev.story, image: media.url, imageAlt: media.altText || prev.story.imageAlt },
      }));
    } else if (pickerTarget.startsWith("occasions.image.")) {
      const idx = parseInt(pickerTarget.replace("occasions.image.", ""), 10);
      setData((prev) => {
        const items = [...prev.occasions.items];
        if (items[idx]) {
          items[idx] = { ...items[idx], image: media.url };
        }
        return { ...prev, occasions: { ...prev.occasions, items } };
      });
    } else if (pickerTarget.startsWith("instagram.image.")) {
      const idx = parseInt(pickerTarget.replace("instagram.image.", ""), 10);
      setData((prev) => {
        const items = [...prev.instagram.items];
        if (items[idx]) {
          items[idx] = { ...items[idx], image: media.url, alt: media.altText || items[idx].alt };
        }
        return { ...prev, instagram: { ...prev.instagram, items } };
      });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (resData.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(resData.message || "Failed to save homepage changes.");
      }
    } catch (err) {
      console.error("Failed to save homepage", err);
      setSaveError("Network error while saving homepage settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = async () => {
    if (!confirm("Are you sure you want to reset all homepage sections to their default content? This cannot be undone.")) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/homepage", {
        method: "POST",
      });
      const resData = await res.json();
      if (resData.success && resData.homepage) {
        setData(resData.homepage);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Reset error", err);
      setSaveError("Failed to reset homepage defaults.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-cocoa-950">
            Homepage CMS
          </h1>
          <p className="text-xs sm:text-sm text-cocoa-700 mt-1">
            Customize copy, banner imagery, section ordering, and visibility for all 10 homepage sections.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleResetToDefaults}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-cocoa-700 hover:bg-cocoa-900/5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-cocoa-800 bg-cream-100 hover:bg-cream-200/80 transition-colors border border-cocoa-900/10"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live</span>
          </a>

          <button
            onClick={handleSave}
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
            <span>{saving ? "Saving..." : saveSuccess ? "Saved!" : "Save Changes"}</span>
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
          <span>Homepage updated successfully! Changes are live on the storefront.</span>
        </div>
      )}

      {/* Main CMS Layout: Left Side Navigation, Right Side Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-4 bg-cream-50 rounded-2xl border border-cocoa-900/10 p-3 space-y-1 shadow-xs">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-cocoa-600">
            Homepage Sections (10)
          </div>

          {SECTIONS.map((sec) => {
            const isSelected = activeTab === sec.key;
            const secData = data[sec.key];
            const isActive = secData?.active ?? true;
            const sortOrder = secData?.sortOrder ?? 1;

            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setActiveTab(sec.key)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition-all flex items-center justify-between group cursor-pointer ${
                  isSelected
                    ? "bg-cocoa-900 text-cream-50 shadow-soft"
                    : "hover:bg-parchment-medium/50 text-cocoa-900"
                }`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs truncate">{sec.label}</span>
                    {!isActive && (
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-medium ${
                        isSelected ? "bg-cream-100/20 text-cream-200" : "bg-cocoa-900/10 text-cocoa-600"
                      }`}>
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className={`text-[10px] truncate mt-0.5 ${isSelected ? "text-cream-200/80" : "text-cocoa-600"}`}>
                    {sec.description}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                      isSelected
                        ? "bg-cream-100/20 text-cream-100"
                        : "bg-parchment-light text-cocoa-700 border border-cocoa-900/10"
                    }`}
                    title="Render Sort Order"
                  >
                    #{sortOrder}
                  </span>
                  <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? "text-cream-200" : "text-cocoa-400"}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Section Editor Area */}
        <div className="lg:col-span-8 bg-cream-50 rounded-2xl border border-cocoa-900/10 p-6 shadow-xs space-y-6">
          {/* Section Sub-Header with Active Toggle and Sort Order */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-cocoa-900/10 gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-cocoa-950">
                {SECTIONS.find((s) => s.key === activeTab)?.label}
              </h2>
              <p className="text-xs text-cocoa-700 mt-0.5">
                {SECTIONS.find((s) => s.key === activeTab)?.description}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* Active Toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={data[activeTab]?.active ?? true}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setData((prev) => ({
                      ...prev,
                      [activeTab]: { ...prev[activeTab], active: checked },
                    }));
                  }}
                  className="w-4 h-4 accent-cocoa-900 rounded cursor-pointer"
                />
                <span className="text-xs font-semibold text-cocoa-950 flex items-center gap-1">
                  {data[activeTab]?.active ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-rose-600" />}
                  <span>{data[activeTab]?.active ? "Visible on Homepage" : "Hidden (Disabled)"}</span>
                </span>
              </label>

              {/* Sort Order Input */}
              <div className="flex items-center gap-1 text-xs text-cocoa-800">
                <span className="text-cocoa-600">Order:</span>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={data[activeTab]?.sortOrder ?? 1}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 1;
                    setData((prev) => ({
                      ...prev,
                      [activeTab]: { ...prev[activeTab], sortOrder: val },
                    }));
                  }}
                  className="w-14 px-2 py-1 text-xs text-center rounded-lg border border-cocoa-900/20 bg-cream-100/50 font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: HERO */}
          {/* ========================================================================= */}
          {activeTab === "hero" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Badge Text (Top Eyebrow Pill)
                </label>
                <input
                  type="text"
                  value={data.hero.badgeText || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, badgeText: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Main Headline
                </label>
                <input
                  type="text"
                  value={data.hero.heading}
                  onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, heading: e.target.value } }))}
                  className="w-full px-3 py-2 text-sm font-serif rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={data.hero.description}
                  onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Primary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={data.hero.primaryCtaText}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, primaryCtaText: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={data.hero.primaryCtaLink}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, primaryCtaLink: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Secondary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={data.hero.secondaryCtaText}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, secondaryCtaText: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Secondary CTA Link
                  </label>
                  <input
                    type="text"
                    value={data.hero.secondaryCtaLink}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, secondaryCtaLink: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                  />
                </div>
              </div>

              {/* Hero Image */}
              <div className="pt-2 border-t border-cocoa-900/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    Hero Showcase Image
                  </label>
                  <button
                    type="button"
                    onClick={() => openMediaPicker("hero.image")}
                    className="inline-flex items-center gap-1.5 text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose from Media Library</span>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={data.hero.image}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, image: e.target.value } }))}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                  />
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-cocoa-900/15 shrink-0 bg-cream-100">
                    <BoutiqueImage src={data.hero.image} alt={data.hero.imageAlt} fill className="object-cover" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Image Alt Text (Accessibility & SEO)
                  </label>
                  <input
                    type="text"
                    value={data.hero.imageAlt}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, imageAlt: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: SIGNATURE */}
          {/* ========================================================================= */}
          {activeTab === "signature" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={data.signature.eyebrow || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, signature: { ...prev.signature, eyebrow: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={data.signature.title}
                  onChange={(e) => setData((prev) => ({ ...prev, signature: { ...prev.signature, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={2}
                  value={data.signature.description}
                  onChange={(e) => setData((prev) => ({ ...prev, signature: { ...prev.signature, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div className="p-3 bg-cream-100/60 rounded-xl text-xs text-cocoa-700 border border-cocoa-900/10">
                Brownies featured in this section automatically display items marked with <strong>Featured: true</strong> in your Product Manager.
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: COLLECTION */}
          {/* ========================================================================= */}
          {activeTab === "collection" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={data.collection.eyebrow || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, collection: { ...prev.collection, eyebrow: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={data.collection.title}
                  onChange={(e) => setData((prev) => ({ ...prev, collection: { ...prev.collection, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={2}
                  value={data.collection.description}
                  onChange={(e) => setData((prev) => ({ ...prev, collection: { ...prev.collection, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: CUSTOMIZATION */}
          {/* ========================================================================= */}
          {activeTab === "customization" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={data.customization.title}
                  onChange={(e) => setData((prev) => ({ ...prev, customization: { ...prev.customization, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={2}
                  value={data.customization.description}
                  onChange={(e) => setData((prev) => ({ ...prev, customization: { ...prev.customization, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Button CTA Text
                  </label>
                  <input
                    type="text"
                    value={data.customization.ctaText}
                    onChange={(e) => setData((prev) => ({ ...prev, customization: { ...prev.customization, ctaText: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                    Advance Notice Pill Text
                  </label>
                  <input
                    type="text"
                    value={data.customization.noticeText || ""}
                    onChange={(e) => setData((prev) => ({ ...prev, customization: { ...prev.customization, noticeText: e.target.value } }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-cocoa-900/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    Feature Image
                  </label>
                  <button
                    type="button"
                    onClick={() => openMediaPicker("customization.image")}
                    className="inline-flex items-center gap-1.5 text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose from Media Library</span>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={data.customization.image}
                    onChange={(e) => setData((prev) => ({ ...prev, customization: { ...prev.customization, image: e.target.value } }))}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                  />
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-cocoa-900/15 shrink-0 bg-cream-100">
                    <BoutiqueImage src={data.customization.image} alt={data.customization.imageAlt} fill className="object-cover" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: OCCASIONS */}
          {/* ========================================================================= */}
          {activeTab === "occasions" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={data.occasions.title}
                  onChange={(e) => setData((prev) => ({ ...prev, occasions: { ...prev.occasions, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={2}
                  value={data.occasions.description}
                  onChange={(e) => setData((prev) => ({ ...prev, occasions: { ...prev.occasions, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              {/* Occasions Cards list */}
              <div className="pt-2 border-t border-cocoa-900/10 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-800">
                  Occasion Cards ({data.occasions.items.length})
                </label>
                <div className="space-y-3">
                  {data.occasions.items.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3 bg-cream-100/50 rounded-xl border border-cocoa-900/10 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-cocoa-950">Card #{idx + 1}: {item.title}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openMediaPicker(`occasions.image.${idx}`)}
                            className="text-xs text-caramel-600 hover:text-caramel-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>Change Image</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Title"
                          value={item.title}
                          onChange={(e) => {
                            const items = [...data.occasions.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            setData((prev) => ({ ...prev, occasions: { ...prev.occasions, items } }));
                          }}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-50"
                        />
                        <input
                          type="text"
                          placeholder="Subtitle"
                          value={item.subtitle}
                          onChange={(e) => {
                            const items = [...data.occasions.items];
                            items[idx] = { ...items[idx], subtitle: e.target.value };
                            setData((prev) => ({ ...prev, occasions: { ...prev.occasions, items } }));
                          }}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-50"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => {
                          const items = [...data.occasions.items];
                          items[idx] = { ...items[idx], description: e.target.value };
                          setData((prev) => ({ ...prev, occasions: { ...prev.occasions, items } }));
                        }}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: WHY US */}
          {/* ========================================================================= */}
          {activeTab === "whyUs" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={data.whyUs.title}
                  onChange={(e) => setData((prev) => ({ ...prev, whyUs: { ...prev.whyUs, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={2}
                  value={data.whyUs.description}
                  onChange={(e) => setData((prev) => ({ ...prev, whyUs: { ...prev.whyUs, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              {/* USP items */}
              <div className="pt-2 border-t border-cocoa-900/10 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-800">
                  Value Propositions ({data.whyUs.items.length})
                </label>
                <div className="space-y-2">
                  {data.whyUs.items.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 bg-cream-100/50 rounded-xl border border-cocoa-900/10 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Title (e.g. Handcrafted)"
                          value={item.title}
                          onChange={(e) => {
                            const items = [...data.whyUs.items];
                            items[idx] = { ...items[idx], title: e.target.value };
                            setData((prev) => ({ ...prev, whyUs: { ...prev.whyUs, items } }));
                          }}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-50 font-semibold"
                        />
                        <input
                          type="text"
                          placeholder="Subtitle (e.g. Small-batch baking)"
                          value={item.subtitle || ""}
                          onChange={(e) => {
                            const items = [...data.whyUs.items];
                            items[idx] = { ...items[idx], subtitle: e.target.value };
                            setData((prev) => ({ ...prev, whyUs: { ...prev.whyUs, items } }));
                          }}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-50"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => {
                          const items = [...data.whyUs.items];
                          items[idx] = { ...items[idx], description: e.target.value };
                          setData((prev) => ({ ...prev, whyUs: { ...prev.whyUs, items } }));
                        }}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 7: BRAND STORY */}
          {/* ========================================================================= */}
          {activeTab === "story" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Tagline / Header Eyebrow
                </label>
                <input
                  type="text"
                  value={data.story.tagline || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, story: { ...prev.story, tagline: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Story Title
                </label>
                <input
                  type="text"
                  value={data.story.title}
                  onChange={(e) => setData((prev) => ({ ...prev, story: { ...prev.story, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              {/* Story Paragraphs */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-cocoa-900">
                  Story Paragraphs (3 Narrative Blocks)
                </label>
                {data.story.paragraphs.map((p, idx) => (
                  <textarea
                    key={idx}
                    rows={3}
                    value={p}
                    onChange={(e) => {
                      const paragraphs = [...data.story.paragraphs];
                      paragraphs[idx] = e.target.value;
                      setData((prev) => ({ ...prev, story: { ...prev.story, paragraphs } }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 leading-relaxed"
                  />
                ))}
              </div>

              {/* Story Image */}
              <div className="pt-2 border-t border-cocoa-900/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    Story Showcase Image
                  </label>
                  <button
                    type="button"
                    onClick={() => openMediaPicker("story.image")}
                    className="inline-flex items-center gap-1.5 text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose from Media Library</span>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={data.story.image}
                    onChange={(e) => setData((prev) => ({ ...prev, story: { ...prev.story, image: e.target.value } }))}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-mono"
                  />
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-cocoa-900/15 shrink-0 bg-cream-100">
                    <BoutiqueImage src={data.story.image} alt={data.story.imageAlt} fill className="object-cover" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 8: OFFERS */}
          {/* ========================================================================= */}
          {activeTab === "offer" && (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50/70 border border-amber-200/60 rounded-xl text-xs text-amber-900 leading-relaxed">
                <strong>Phase 7 Integration:</strong> This section automatically renders the top active/featured promotion created in your <strong>Offers & Promotions Manager</strong>. You can optionally override the title and description here.
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Custom Heading Override (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Leave empty to use the offer title directly"
                  value={data.offer.headingOverride || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, offer: { ...prev.offer, headingOverride: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Custom Description Override (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Leave empty to use the offer description directly"
                  value={data.offer.descriptionOverride || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, offer: { ...prev.offer, descriptionOverride: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 9: INSTAGRAM */}
          {/* ========================================================================= */}
          {activeTab === "instagram" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={data.instagram.title}
                  onChange={(e) => setData((prev) => ({ ...prev, instagram: { ...prev.instagram, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={2}
                  value={data.instagram.description}
                  onChange={(e) => setData((prev) => ({ ...prev, instagram: { ...prev.instagram, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              {/* Instagram Grid Items */}
              <div className="pt-2 border-t border-cocoa-900/10 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-800">
                  Instagram Grid Images ({data.instagram.items.length})
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.instagram.items.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 bg-cream-100/50 rounded-xl border border-cocoa-900/10 flex gap-3 items-center">
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-cocoa-900/10 bg-cream-100 shrink-0">
                        <BoutiqueImage src={item.image} alt={item.alt} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <p className="text-xs font-semibold text-cocoa-950 truncate">Post #{idx + 1}</p>
                        <p className="text-[10px] text-cocoa-700 truncate">{item.caption || item.alt}</p>
                        <button
                          type="button"
                          onClick={() => openMediaPicker(`instagram.image.${idx}`)}
                          className="text-[10px] text-caramel-600 hover:text-caramel-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>Replace Image</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 10: WHATSAPP CTA */}
          {/* ========================================================================= */}
          {activeTab === "whatsappCta" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  Badge Eyebrow Text
                </label>
                <input
                  type="text"
                  value={data.whatsappCta.badgeText || ""}
                  onChange={(e) => setData((prev) => ({ ...prev, whatsappCta: { ...prev.whatsappCta, badgeText: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  CTA Heading
                </label>
                <input
                  type="text"
                  value={data.whatsappCta.title}
                  onChange={(e) => setData((prev) => ({ ...prev, whatsappCta: { ...prev.whatsappCta, title: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  CTA Description
                </label>
                <textarea
                  rows={2}
                  value={data.whatsappCta.description}
                  onChange={(e) => setData((prev) => ({ ...prev, whatsappCta: { ...prev.whatsappCta, description: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                  WhatsApp Button Text
                </label>
                <input
                  type="text"
                  value={data.whatsappCta.ctaText}
                  onChange={(e) => setData((prev) => ({ ...prev, whatsappCta: { ...prev.whatsappCta, ctaText: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setPickerTarget(null);
        }}
        title="Choose Image for Homepage"
        defaultCategory="homepage"
        onSelect={handleMediaSelect}
      />
    </div>
  );
}
