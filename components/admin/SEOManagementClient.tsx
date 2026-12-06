"use client";

import React, { useState } from "react";
import { SiteSettings } from "@/types/settings";
import { SelectDropdown } from "@/components/ui/SelectDropdown";
import {
  Globe,
  Save,
  Loader2,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Search,
  Share2,
  Shield,
  FileText,
} from "lucide-react";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface SEOManagementClientProps {
  initialSettings: SiteSettings;
}

export default function SEOManagementClient({ initialSettings }: SEOManagementClientProps) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"global" | "pages" | "robots" | "preview">("global");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // Form states
  const [seoTitle, setSeoTitle] = useState(settings.seoTitle || "Happiee-Cakez | Brownies & Custom Brownie Cakes");
  const [seoDescription, setSeoDescription] = useState(
    settings.seoDescription ||
      "Handmade chocolate brownies, signature creations, and custom letter & number celebration brownies baked fresh in small batches. Enquire on WhatsApp."
  );
  const [defaultOgImage, setDefaultOgImage] = useState(settings.defaultOgImage || "");
  const [siteKeywords, setSiteKeywords] = useState(settings.siteKeywords || "");
  const [canonicalBaseUrl, setCanonicalBaseUrl] = useState(settings.canonicalBaseUrl || "https://happiee-cakez.com");
  const [googleVerification, setGoogleVerification] = useState(settings.googleVerification || "");
  const [twitterCard, setTwitterCard] = useState<"summary" | "summary_large_image">(
    settings.twitterCard || "summary_large_image"
  );
  const [robotsNoIndex, setRobotsNoIndex] = useState(Boolean(settings.robotsNoIndex));
  const [robotsNoFollow, setRobotsNoFollow] = useState(Boolean(settings.robotsNoFollow));

  // Page overrides
  const [homepageTitle, setHomepageTitle] = useState(settings.homepageTitle || "");
  const [homepageDescription, setHomepageDescription] = useState(settings.homepageDescription || "");
  const [aboutTitle, setAboutTitle] = useState(settings.aboutTitle || "");
  const [aboutDescription, setAboutDescription] = useState(settings.aboutDescription || "");
  const [contactTitle, setContactTitle] = useState(settings.contactTitle || "");
  const [contactDescription, setContactDescription] = useState(settings.contactDescription || "");
  const [customizeTitle, setCustomizeTitle] = useState(settings.customizeTitle || "");
  const [customizeDescription, setCustomizeDescription] = useState(settings.customizeDescription || "");

  // Save handler
  const handleSave = async () => {
    setLoading(true);
    setError("");
    setSaved(false);

    try {
      const payload: Partial<SiteSettings> = {
        seoTitle,
        seoDescription,
        defaultOgImage,
        siteKeywords,
        canonicalBaseUrl,
        googleVerification,
        twitterCard,
        robotsNoIndex,
        robotsNoFollow,
        homepageTitle,
        homepageDescription,
        aboutTitle,
        aboutDescription,
        contactTitle,
        contactDescription,
        customizeTitle,
        customizeDescription,
      };

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save SEO settings.");
      }

      setSettings(data.settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Helper for character count badge
  const renderCharBadge = (current: number, min: number, max: number) => {
    const isOptimal = current >= min && current <= max;
    const isOver = current > max;
    return (
      <span
        className={`text-xs px-2 py-0.5 rounded-full font-mono font-medium ${
          isOptimal
            ? "bg-sage-100 text-sage-800 border border-sage-300"
            : isOver
            ? "bg-red-100 text-red-800 border border-red-300"
            : "bg-cream-200 text-cocoa-700"
        }`}
      >
        {current} / {max} chars {isOptimal ? "• Optimal" : isOver ? "• Too Long" : ""}
      </span>
    );
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-cocoa-900/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cocoa-700 mb-1">
            <Globe className="w-3.5 h-3.5" />
            <span>Search Discoverability & Metadata</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-cocoa-950">
            SEO Management Console
          </h1>
          <p className="text-sm text-cocoa-800/80 mt-1">
            Control search engine titles, social sharing previews, Google Search Console, and canonical URLs.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 transition-colors text-sm font-medium shadow-soft disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4 text-sage-400" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{loading ? "Saving..." : saved ? "Saved ✓" : "Save SEO Settings"}</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-900 text-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div className="p-4 rounded-xl bg-sage-50 border border-sage-200 flex items-center gap-3 text-sage-900 text-sm">
          <Check className="w-5 h-5 text-sage-700 shrink-0" />
          <span>SEO settings updated successfully! Changes reflect immediately in live metadata and sitemap.</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-cocoa-900/10 pb-2">
        <button
          onClick={() => setActiveTab("global")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
            activeTab === "global"
              ? "bg-cocoa-900 text-cream-50 shadow-soft"
              : "bg-cream-100 text-cocoa-800 hover:bg-cream-200"
          }`}
        >
          Global SEO & Brand
        </button>
        <button
          onClick={() => setActiveTab("pages")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
            activeTab === "pages"
              ? "bg-cocoa-900 text-cream-50 shadow-soft"
              : "bg-cream-100 text-cocoa-800 hover:bg-cream-200"
          }`}
        >
          Page-Specific Overrides
        </button>
        <button
          onClick={() => setActiveTab("robots")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
            activeTab === "robots"
              ? "bg-cocoa-900 text-cream-50 shadow-soft"
              : "bg-cream-100 text-cocoa-800 hover:bg-cream-200"
          }`}
        >
          Robots & Webmaster
        </button>
        <button
          onClick={() => setActiveTab("preview")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
            activeTab === "preview"
              ? "bg-cocoa-900 text-cream-50 shadow-soft"
              : "bg-cream-100 text-cocoa-800 hover:bg-cream-200"
          }`}
        >
          Live Search & Social Preview
        </button>
      </div>

      {/* TAB 1: GLOBAL SEO */}
      {activeTab === "global" && (
        <div className="space-y-6">
          <div className="bg-cream-50 p-6 sm:p-8 rounded-2xl border border-cocoa-900/10 space-y-6 shadow-soft">
            <div className="flex items-center gap-2 text-cocoa-950 font-serif text-lg font-semibold border-b border-cocoa-900/10 pb-3">
              <Search className="w-5 h-5 text-cocoa-800" />
              <span>Default Search Metadata</span>
            </div>

            {/* Global Title */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                  Global SEO Title
                </label>
                {renderCharBadge(seoTitle.length, 45, 60)}
              </div>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Happiee-Cakez | Brownies & Custom Brownie Cakes"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
              <p className="text-xs text-cocoa-700/80 mt-1">
                Used as default title for search results and browser tabs when a page has no custom title.
              </p>
            </div>

            {/* Global Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-cocoa-900">
                  Global Meta Description
                </label>
                {renderCharBadge(seoDescription.length, 130, 160)}
              </div>
              <textarea
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Handmade chocolate brownies, signature creations, and custom letter & number celebration brownies baked fresh in small batches..."
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
              <p className="text-xs text-cocoa-700/80 mt-1">
                The snippet displayed below the title in Google search results. Aim for 140–160 characters.
              </p>
            </div>

            {/* Site Keywords */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1.5">
                Site Keywords (Comma-separated)
              </label>
              <input
                type="text"
                value={siteKeywords}
                onChange={(e) => setSiteKeywords(e.target.value)}
                placeholder="brownies, handmade brownies, chocolate brownies, custom brownies, eggless brownies"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
            </div>

            {/* Canonical Base URL */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1.5">
                Canonical Base URL
              </label>
              <input
                type="url"
                value={canonicalBaseUrl}
                onChange={(e) => setCanonicalBaseUrl(e.target.value)}
                placeholder="https://happiee-cakez.com"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
              <p className="text-xs text-cocoa-700/80 mt-1">
                The authoritative domain used for generating self-referencing canonical links and XML sitemaps.
              </p>
            </div>

            {/* Default OpenGraph Image */}
            <div className="pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1.5">
                Default Social Sharing (OpenGraph) Image
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {defaultOgImage ? (
                  <div className="relative w-36 h-20 rounded-xl overflow-hidden border border-cocoa-900/20 shrink-0 bg-cream-200">
                    <BoutiqueImage
                      src={defaultOgImage}
                      alt="Default OG Preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-36 h-20 rounded-xl border-2 border-dashed border-cocoa-900/20 flex flex-col items-center justify-center text-cocoa-600 bg-cream-100 shrink-0 text-xs">
                    <ImageIcon className="w-5 h-5 mb-1 opacity-50" />
                    <span>No image set</span>
                  </div>
                )}

                <div className="flex-1 space-y-2 w-full">
                  <input
                    type="url"
                    value={defaultOgImage}
                    onChange={(e) => setDefaultOgImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMediaPickerOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cream-200 hover:bg-cream-300 text-cocoa-900 text-xs font-medium border border-cocoa-900/10 transition-colors"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Choose from Media Library</span>
                    </button>
                    {defaultOgImage && (
                      <button
                        type="button"
                        onClick={() => setDefaultOgImage("")}
                        className="px-3 py-1.5 rounded-lg text-xs text-red-700 hover:bg-red-50 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-xs text-cocoa-700/80 mt-2">
                Recommended dimensions: 1200 × 630 px. Used when links are shared on WhatsApp, Facebook, iMessage, and LinkedIn.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PAGE-SPECIFIC OVERRIDES */}
      {activeTab === "pages" && (
        <div className="space-y-6">
          <div className="bg-cream-50 p-6 sm:p-8 rounded-2xl border border-cocoa-900/10 space-y-6 shadow-soft">
            <div className="flex items-center gap-2 text-cocoa-950 font-serif text-lg font-semibold border-b border-cocoa-900/10 pb-3">
              <FileText className="w-5 h-5 text-cocoa-800" />
              <span>Static Pages SEO Customization</span>
            </div>

            {/* Homepage Override */}
            <div className="space-y-3 p-4 bg-parchment-light/80 rounded-xl border border-cocoa-900/10">
              <span className="font-serif text-sm font-semibold text-cocoa-950 block">
                Homepage ( / )
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  value={homepageTitle}
                  onChange={(e) => setHomepageTitle(e.target.value)}
                  placeholder="Leave empty to use Global Title"
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                <textarea
                  rows={2}
                  value={homepageDescription}
                  onChange={(e) => setHomepageDescription(e.target.value)}
                  placeholder="Leave empty to use Global Description"
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>
            </div>

            {/* About Page Override */}
            <div className="space-y-3 p-4 bg-parchment-light/80 rounded-xl border border-cocoa-900/10">
              <span className="font-serif text-sm font-semibold text-cocoa-950 block">
                About Page ( /about )
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  value={aboutTitle}
                  onChange={(e) => setAboutTitle(e.target.value)}
                  placeholder="About Happiee-Cakez | Handmade Brownies"
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                <textarea
                  rows={2}
                  value={aboutDescription}
                  onChange={(e) => setAboutDescription(e.target.value)}
                  placeholder="The story behind Happiee-Cakez. Pure couverture chocolate, slow-baked fudgy textures..."
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>
            </div>

            {/* Customize Atelier Override */}
            <div className="space-y-3 p-4 bg-parchment-light/80 rounded-xl border border-cocoa-900/10">
              <span className="font-serif text-sm font-semibold text-cocoa-950 block">
                Custom Brownie Atelier ( /customize )
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  value={customizeTitle}
                  onChange={(e) => setCustomizeTitle(e.target.value)}
                  placeholder="Customize Your Brownie | Happiee-Cakez"
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                <textarea
                  rows={2}
                  value={customizeDescription}
                  onChange={(e) => setCustomizeDescription(e.target.value)}
                  placeholder="Create your custom celebration brownie. Choose styles, flavours, weights, letters, numbers..."
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>
            </div>

            {/* Contact Page Override */}
            <div className="space-y-3 p-4 bg-parchment-light/80 rounded-xl border border-cocoa-900/10">
              <span className="font-serif text-sm font-semibold text-cocoa-950 block">
                Contact Page ( /contact )
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  value={contactTitle}
                  onChange={(e) => setContactTitle(e.target.value)}
                  placeholder="Contact Happiee-Cakez"
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                <textarea
                  rows={2}
                  value={contactDescription}
                  onChange={(e) => setContactDescription(e.target.value)}
                  placeholder="Connect with Happiee-Cakez for orders, custom creations, and bulk gifting..."
                  className="w-full bg-cream-50 border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROBOTS & WEBMASTER */}
      {activeTab === "robots" && (
        <div className="space-y-6">
          <div className="bg-cream-50 p-6 sm:p-8 rounded-2xl border border-cocoa-900/10 space-y-6 shadow-soft">
            <div className="flex items-center gap-2 text-cocoa-950 font-serif text-lg font-semibold border-b border-cocoa-900/10 pb-3">
              <Shield className="w-5 h-5 text-cocoa-800" />
              <span>Search Engine Crawling & Verification</span>
            </div>

            {/* Google Search Console Verification */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1.5">
                Google Search Console Verification Code
              </label>
              <input
                type="text"
                value={googleVerification}
                onChange={(e) => setGoogleVerification(e.target.value)}
                placeholder="e.g. google-site-verification=abc123xyz456 or just the verification string"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-sm text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
              <p className="text-xs text-cocoa-700/80 mt-1">
                Automatically rendered as &lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt; on all pages.
              </p>
            </div>

            {/* Twitter Card Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900 mb-1.5">
                Twitter / X Card Format
              </label>
              <SelectDropdown
                value={twitterCard}
                onChange={(val) => setTwitterCard(val as "summary" | "summary_large_image")}
                variant="field"
                ariaLabel="Twitter / X Card Format"
                className="text-sm px-4"
                options={[
                  {
                    value: "summary_large_image",
                    label: "Summary Large Image (Recommended for Bakery Photography)",
                  },
                  { value: "summary", label: "Small Summary Card" },
                ]}
              />
            </div>

            {/* Global Robots Toggles */}
            <div className="pt-4 border-t border-cocoa-900/10 space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-900 block">
                Indexation & Crawl Directives
              </span>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={robotsNoIndex}
                  onChange={(e) => setRobotsNoIndex(e.target.checked)}
                  className="mt-1 rounded text-cocoa-900 focus:ring-cocoa-700 w-4 h-4"
                />
                <div>
                  <span className="text-sm font-semibold text-cocoa-950 block">
                    Disallow Search Engine Indexing (noindex)
                  </span>
                  <span className="text-xs text-cocoa-700/80">
                    Instructs Google, Bing, and other crawlers NOT to index this entire website. Useful during private maintenance.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={robotsNoFollow}
                  onChange={(e) => setRobotsNoFollow(e.target.checked)}
                  className="mt-1 rounded text-cocoa-900 focus:ring-cocoa-700 w-4 h-4"
                />
                <div>
                  <span className="text-sm font-semibold text-cocoa-950 block">
                    Disallow Link Following (nofollow)
                  </span>
                  <span className="text-xs text-cocoa-700/80">
                    Instructs crawlers not to follow outbound links on your pages.
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LIVE PREVIEWS */}
      {activeTab === "preview" && (
        <div className="space-y-6">
          <div className="bg-cream-50 p-6 sm:p-8 rounded-2xl border border-cocoa-900/10 space-y-6 shadow-soft">
            <div className="flex items-center gap-2 text-cocoa-950 font-serif text-lg font-semibold border-b border-cocoa-900/10 pb-3">
              <Share2 className="w-5 h-5 text-cocoa-800" />
              <span>Real-Time Search & Social Simulation</span>
            </div>

            {/* Google SERP Preview */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-700 block">
                Google Search Result (SERP) Preview
              </span>
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm max-w-2xl font-sans">
                <div className="text-xs text-gray-600 truncate mb-1">
                  {canonicalBaseUrl} &rsaquo;
                </div>
                <div className="text-lg text-[#1a0dab] hover:underline cursor-pointer font-medium leading-snug line-clamp-1">
                  {homepageTitle || seoTitle}
                </div>
                <div className="text-sm text-[#4d5156] mt-1 leading-normal line-clamp-2">
                  {homepageDescription || seoDescription}
                </div>
              </div>
            </div>

            {/* Social Share Card Preview */}
            <div className="space-y-2 pt-4 border-t border-cocoa-900/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-cocoa-700 block">
                Social Share Card (WhatsApp / X / Facebook Preview)
              </span>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden max-w-md font-sans">
                <div className="relative aspect-[1.91/1] bg-cream-200">
                  {defaultOgImage ? (
                    <BoutiqueImage
                      src={defaultOgImage}
                      alt="Social Card Preview"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-cocoa-600/40 text-xs">
                      No OG Image Configured
                    </div>
                  )}
                </div>
                <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-1">
                  <span className="text-[11px] uppercase tracking-wider text-gray-500 block">
                    {canonicalBaseUrl.replace(/^https?:\/\//, "")}
                  </span>
                  <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                    {homepageTitle || seoTitle}
                  </p>
                  <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                    {homepageDescription || seoDescription}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(item) => {
          setDefaultOgImage(item.url);
          setMediaPickerOpen(false);
        }}
        defaultCategory="branding"
      />
    </div>
  );
}
