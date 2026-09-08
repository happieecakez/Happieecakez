"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Offer, CreateOfferInput, OfferType } from "@/types/offer";
import { Product } from "@/types/product";
import { slugify } from "@/lib/data/adminStore";
import {
  ArrowLeft,
  Save,
  Loader2,
  ExternalLink,
  Sparkles,
  Check,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { RibbonBow } from "@/components/ui/BrandFlourishes";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface OfferFormProps {
  initialOffer?: Offer;
  products: Product[];
  mode: "create" | "edit";
}

const OFFER_TYPES: { id: OfferType; label: string; desc: string }[] = [
  { id: "percentage", label: "Percentage Discount", desc: "e.g. 10% OFF selected boxes" },
  { id: "fixed", label: "Fixed Amount Discount", desc: "e.g. ₹100 OFF festival orders" },
  { id: "special_price", label: "Special Promotional Price", desc: "Special pricing quoted on WhatsApp" },
  { id: "combo", label: "Combo / Bundle", desc: "e.g. Brownie Box + Assorted Dip bundle" },
  { id: "enquiry_only", label: "Enquiry-Only Promotion", desc: "Seasonal or event feature without numeric discount" },
];

export default function OfferForm({
  initialOffer,
  products,
  mode,
}: OfferFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Form states
  const [title, setTitle] = useState(initialOffer?.title || "");
  const [slug, setSlug] = useState(initialOffer?.slug || "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === "edit");
  const [shortDescription, setShortDescription] = useState(
    initialOffer?.shortDescription || ""
  );
  const [description, setDescription] = useState(
    initialOffer?.description || ""
  );
  const [offerType, setOfferType] = useState<OfferType>(
    initialOffer?.offerType || "percentage"
  );
  const [discountValue, setDiscountValue] = useState<string>(
    initialOffer?.discountValue !== null && initialOffer?.discountValue !== undefined
      ? String(initialOffer.discountValue)
      : "10"
  );
  const [bannerImage, setBannerImage] = useState(
    initialOffer?.bannerImage ||
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=80"
  );
  const [appliesToAll, setAppliesToAll] = useState(
    initialOffer?.appliesToAll !== undefined ? initialOffer.appliesToAll : true
  );
  const [applicableProductIds, setApplicableProductIds] = useState<string[]>(
    initialOffer?.applicableProductIds || []
  );

  // Format date helper for datetime-local input
  const toInputDate = (isoStr?: string | null) => {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr);
      return d.toISOString().slice(0, 16);
    } catch {
      return "";
    }
  };

  const [startAt, setStartAt] = useState(toInputDate(initialOffer?.startAt));
  const [endAt, setEndAt] = useState(toInputDate(initialOffer?.endAt));
  const [active, setActive] = useState(initialOffer?.active ?? true);
  const [featured, setFeatured] = useState(initialOffer?.featured ?? false);
  const [sortOrder, setSortOrder] = useState<number>(initialOffer?.sortOrder ?? 1);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaModalTarget, setMediaModalTarget] = useState<"banner" | "og">("banner");

  // Phase 9 SEO states
  const [seoTitle, setSeoTitle] = useState(initialOffer?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialOffer?.seoDescription || "");
  const [ogTitle, setOgTitle] = useState(initialOffer?.ogTitle || "");
  const [ogDescription, setOgDescription] = useState(initialOffer?.ogDescription || "");
  const [ogImage, setOgImage] = useState(initialOffer?.ogImage || "");
  const [canonicalUrl, setCanonicalUrl] = useState(initialOffer?.canonicalUrl || "");
  const [noindex, setNoindex] = useState(Boolean(initialOffer?.noindex));
  const [showSeoSection, setShowSeoSection] = useState(false);

  // Auto-slug
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  // Toggle specific product in applicable list
  const toggleProduct = (productId: string) => {
    if (applicableProductIds.includes(productId)) {
      setApplicableProductIds(applicableProductIds.filter((id) => id !== productId));
    } else {
      setApplicableProductIds([...applicableProductIds, productId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Offer name is required.");
      return;
    }

    if (!description.trim()) {
      setError("Detailed description is required.");
      return;
    }

    if (offerType === "percentage") {
      const num = Number(discountValue);
      if (isNaN(num) || num < 1 || num > 100) {
        setError("Percentage discount must be between 1 and 100.");
        return;
      }
    } else if (offerType === "fixed") {
      const num = Number(discountValue);
      if (isNaN(num) || num <= 0) {
        setError("Fixed discount must be a positive number.");
        return;
      }
    }

    if (startAt && endAt) {
      if (new Date(endAt) < new Date(startAt)) {
        setError("End date must not be before start date.");
        return;
      }
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    const numericDiscount =
      offerType === "percentage" || offerType === "fixed"
        ? Number(discountValue)
        : null;

    const payload: CreateOfferInput = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      shortDescription: shortDescription.trim() || undefined,
      description: description.trim(),
      offerType,
      discountType:
        offerType === "percentage"
          ? "percentage"
          : offerType === "fixed"
          ? "fixed"
          : "none",
      discountValue: numericDiscount,
      bannerImage: bannerImage.trim() || undefined,
      startAt: startAt ? new Date(startAt).toISOString() : null,
      endAt: endAt ? new Date(endAt).toISOString() : null,
      active,
      featured,
      sortOrder: Number(sortOrder) || 1,
      appliesToAll,
      applicableProductIds: appliesToAll ? [] : applicableProductIds,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
      ogTitle: ogTitle.trim() || undefined,
      ogDescription: ogDescription.trim() || undefined,
      ogImage: ogImage.trim() || undefined,
      canonicalUrl: canonicalUrl.trim() || undefined,
      noindex,
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/offers"
          : `/api/admin/offers/${initialOffer?.id}`;

      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save promotion.");
      } else {
        setSuccess(true);
        if (mode === "create") {
          router.push("/admin/offers");
          router.refresh();
        } else {
          router.refresh();
          setTimeout(() => setSuccess(false), 3000);
        }
      }
    } catch {
      setError("An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Preview badge text
  let benefitPreview = "Special Promotion";
  if (offerType === "percentage" && discountValue) {
    benefitPreview = `${discountValue}% OFF`;
  } else if (offerType === "fixed" && discountValue) {
    benefitPreview = `₹${discountValue} OFF`;
  } else if (offerType === "special_price") {
    benefitPreview = "Special Price";
  } else if (offerType === "combo") {
    benefitPreview = "Combo Offer";
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/offers"
            className="p-2 rounded-xl bg-cream-50 hover:bg-parchment-medium border border-cocoa-900/10 text-cocoa-700 hover:text-cocoa-950 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa-950">
              {mode === "create" ? "Create Promotional Offer" : `Edit: ${initialOffer?.title}`}
            </h2>
            <p className="text-xs text-cocoa-700/80">
              Configure weekend specials, festival combos, or product-specific promotions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {mode === "edit" && initialOffer && (
            <a
              href={`/offers/${initialOffer.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-cocoa-800 bg-parchment-medium/40 hover:bg-parchment-medium/80 border border-cocoa-900/10 transition-colors"
            >
              <span>View Public Page</span>
              <ExternalLink className="w-3 h-3 text-cocoa-600" />
            </a>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 active:bg-cocoa-950 transition-all shadow-soft cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{mode === "create" ? "Publish Offer" : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-blush-50 border border-blush-200 text-rose-800 text-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-sage-50 border border-sage-200 text-sage-800 text-xs animate-in fade-in">
          <Check className="w-4 h-4 shrink-0 text-sage-600" />
          <span>Promotion updated successfully! Live website reflects changes immediately.</span>
        </div>
      )}

      {/* Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Basic Identity */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              1. Promotion Identity
            </h3>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-cocoa-900">
                Offer Title <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Weekend Brownie Box"
                required
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 font-medium focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
            </div>

            {/* Slug */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-cocoa-900">
                URL Slug
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cocoa-700/40 text-[11px] font-mono select-none">
                  /offers/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setSlugManuallyEdited(true);
                  }}
                  placeholder="weekend-brownie-box"
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl pl-18 pr-4 py-2.5 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>
            </div>

            {/* Short Description */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-cocoa-900">
                Short Tagline / Catchphrase
              </label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="e.g. A little extra happiness for the weekend."
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
            </div>

            {/* Full Description */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-cocoa-900">
                Detailed Offer Description <span className="text-rose-600">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the offer details, included flavours, weekend baking schedule, or celebration packaging..."
                required
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl p-4 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 leading-relaxed"
              />
            </div>
          </div>

          {/* Card: Offer Type & Discount */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              2. Benefit & Promotion Type
            </h3>

            {/* Type selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-cocoa-900">
                Offer Category
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OFFER_TYPES.map((t) => {
                  const isSelected = offerType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOfferType(t.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-cocoa-900 text-cream-50 border-cocoa-900 shadow-soft"
                          : "bg-parchment-light border-cocoa-900/10 text-cocoa-900 hover:bg-parchment-medium"
                      }`}
                    >
                      <div className="font-semibold text-xs">{t.label}</div>
                      <div className={`text-[10px] mt-0.5 ${isSelected ? "text-cream-200" : "text-cocoa-700/80"}`}>
                        {t.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Discount Value input (shown if percentage or fixed) */}
            {(offerType === "percentage" || offerType === "fixed") && (
              <div className="space-y-1.5 pt-2 border-t border-cocoa-900/10">
                <label className="block text-xs font-semibold text-cocoa-900">
                  {offerType === "percentage" ? "Discount Percentage (1–100 %)" : "Fixed Discount Amount (₹)"}
                </label>
                <div className="relative max-w-xs">
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    min={offerType === "percentage" ? "1" : "1"}
                    max={offerType === "percentage" ? "100" : undefined}
                    placeholder={offerType === "percentage" ? "10" : "100"}
                    required
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl pl-4 pr-12 py-2.5 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-cocoa-700">
                    {offerType === "percentage" ? "% OFF" : "₹ OFF"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Card: Applicable Brownies */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              3. Applicable Brownies
            </h3>

            {/* Scope Radio */}
            <div className="flex items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="product-scope"
                  checked={appliesToAll}
                  onChange={() => setAppliesToAll(true)}
                  className="accent-cocoa-900"
                />
                <span className="font-medium text-cocoa-950">Applies to All Brownies</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="product-scope"
                  checked={!appliesToAll}
                  onChange={() => setAppliesToAll(false)}
                  className="accent-cocoa-900"
                />
                <span className="font-medium text-cocoa-950">Select Specific Brownies</span>
              </label>
            </div>

            {/* Product multi-select list */}
            {!appliesToAll && (
              <div className="pt-2 space-y-2">
                <div className="text-[11px] text-cocoa-700">
                  Select which brownies qualify for this promotion:
                </div>
                <div className="max-h-60 overflow-y-auto border border-cocoa-900/10 rounded-xl p-2 bg-parchment-light/60 divide-y divide-cocoa-900/5">
                  {products.map((p) => {
                    const selected = applicableProductIds.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => toggleProduct(p.id)}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                          selected ? "bg-cream-100/90 font-medium" : "hover:bg-cream-100/40"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-cocoa-900/10 shrink-0">
                            <BoutiqueImage
                              src={p.image}
                              alt={p.name}
                              fill
                              className="object-cover"
                              sizes="32px"
                            />
                          </div>
                          <span className="text-xs text-cocoa-950 truncate">{p.name}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => {}} // Handled by div click
                          className="accent-cocoa-900 w-4 h-4 rounded ml-2"
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="text-[10px] text-cocoa-700">
                  {applicableProductIds.length} {applicableProductIds.length === 1 ? "brownie" : "brownies"} selected
                </div>
              </div>
            )}
          </div>

          {/* Card: Validity Dates */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900">
                4. Schedule & Timezone (IST)
              </h3>
              <span className="text-[10px] text-cocoa-700 font-mono">Asia/Kolkata (UTC+05:30)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  Start Date & Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                <div className="text-[10px] text-cocoa-700/70">
                  Leave blank to activate immediately upon publish.
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  End Date & Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                <div className="text-[10px] text-cocoa-700/70">
                  Offer automatically expires when this timestamp passes.
                </div>
              </div>
            </div>
          </div>

          {/* Card: Banner Photography */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              5. Banner Photography
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-cocoa-900">
                  Banner Image URL
                </label>
                <button
                  type="button"
                  onClick={() => setMediaModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Choose from Media Library</span>
                </button>
              </div>
              <div className="flex gap-3 items-center">
                <input
                  type="url"
                  value={bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
                {bannerImage && (
                  <div className="relative w-16 h-10 rounded-lg overflow-hidden border border-cocoa-900/10 shrink-0 bg-parchment-medium">
                    <BoutiqueImage
                      src={bannerImage}
                      alt="Banner preview"
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card: SEO & Social Sharing */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900">
                  6. Search Engine Optimization (SEO)
                </h3>
                <p className="text-[11px] text-cocoa-700/80">
                  Optional overrides. If left blank, metadata is generated automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSeoSection(!showSeoSection)}
                className="text-xs font-medium text-caramel-600 hover:text-caramel-700"
              >
                {showSeoSection ? "Collapse ▲" : "Configure SEO ▼"}
              </button>
            </div>

            {showSeoSection && (
              <div className="space-y-4 pt-2">
                {/* SEO Title */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="offer-seo-title" className="block text-xs font-semibold text-cocoa-900">
                      SEO Page Title
                    </label>
                    <span className="text-[10px] text-cocoa-700/80">
                      {seoTitle.length} / 60 chars
                    </span>
                  </div>
                  <input
                    id="offer-seo-title"
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={`${title || "Offer Title"} | Happiee-Cakez`}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* SEO Description */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="offer-seo-desc" className="block text-xs font-semibold text-cocoa-900">
                      Meta Description
                    </label>
                    <span className="text-[10px] text-cocoa-700/80">
                      {seoDescription.length} / 160 chars
                    </span>
                  </div>
                  <textarea
                    id="offer-seo-desc"
                    rows={2}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={shortDescription || description || "Special promotional offer from Happiee-Cakez..."}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Social Share Title */}
                <div className="space-y-1">
                  <label htmlFor="offer-og-title" className="block text-xs font-semibold text-cocoa-900">
                    Social Sharing Title (OG Title)
                  </label>
                  <input
                    id="offer-og-title"
                    type="text"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder="Leave empty to use SEO Title"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Social Share Description */}
                <div className="space-y-1">
                  <label htmlFor="offer-og-desc" className="block text-xs font-semibold text-cocoa-900">
                    Social Sharing Description (OG Description)
                  </label>
                  <textarea
                    id="offer-og-desc"
                    rows={2}
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    placeholder="Leave empty to use Meta Description"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* OpenGraph Image */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="offer-og-image" className="block text-xs font-semibold text-cocoa-900">
                      Social Sharing Image (OG)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMediaModalTarget("og");
                        setMediaModalOpen(true);
                      }}
                      className="text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                    >
                      Choose from Library
                    </button>
                  </div>
                  <input
                    id="offer-og-image"
                    type="url"
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="Leave empty to use Banner Image"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Canonical URL */}
                <div className="space-y-1">
                  <label htmlFor="offer-canonical-url" className="block text-xs font-semibold text-cocoa-900">
                    Canonical URL Override
                  </label>
                  <input
                    id="offer-canonical-url"
                    type="url"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder={`https://happiee-cakez.com/offers/${slug || "offer-slug"}`}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Noindex toggle */}
                <div className="flex items-center gap-3 pt-2 border-t border-cocoa-900/10">
                  <input
                    id="offer-noindex-toggle"
                    type="checkbox"
                    checked={noindex}
                    onChange={(e) => setNoindex(e.target.checked)}
                    className="w-4 h-4 accent-cocoa-900 rounded cursor-pointer"
                  />
                  <div>
                    <label htmlFor="offer-noindex-toggle" className="text-xs font-semibold text-cocoa-950 cursor-pointer block">
                      Hide from Search Engines (noindex)
                    </label>
                    <span className="text-[10px] text-cocoa-700/80">
                      Disables Google indexing for this specific promotion and excludes it from XML sitemaps.
                    </span>
                  </div>
                </div>

                {/* Live Google Search Preview */}
                <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-1 mt-3">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                    Google Search Preview
                  </span>
                  <div className="text-[11px] text-gray-600 truncate">
                    https://happiee-cakez.com &rsaquo; offers &rsaquo; {slug || "offer-slug"}
                  </div>
                  <div className="text-sm text-[#1a0dab] font-medium leading-snug line-clamp-1">
                    {seoTitle || `${title || "Offer Title"} | Happiee-Cakez`}
                  </div>
                  <div className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed">
                    {seoDescription || shortDescription || description || "Special promotional offer from Happiee-Cakez handmade brownies..."}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Status, Showcase & Live Boutique Preview */}
        <div className="space-y-6">
          {/* Card: Controls */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              Status & Spotlight
            </h3>

            {/* Active Switch */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-cocoa-950">
                  Active Promotion
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  Eligible to display on store
                </div>
              </div>
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-4 h-4 accent-sage-700 rounded cursor-pointer"
              />
            </div>

            {/* Featured Switch */}
            <div className="flex items-center justify-between border-t border-cocoa-900/10 pt-4">
              <div>
                <div className="flex items-center gap-1 text-xs font-semibold text-cocoa-950">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Homepage Feature</span>
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  Showcase in homepage hero offer section
                </div>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
              />
            </div>

            {/* Sort Order */}
            <div className="space-y-1.5 border-t border-cocoa-900/10 pt-4">
              <label className="block text-xs font-semibold text-cocoa-900">
                Priority Rank (Sort Order)
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                min="1"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
              <div className="text-[10px] text-cocoa-700/70">
                Lower numbers have higher display precedence.
              </div>
            </div>
          </div>

          {/* Card: Live Boutique Preview Card */}
          <div className="bg-cream-50 rounded-2xl p-5 border border-cocoa-900/10 shadow-xs space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-cocoa-700">
              Live Boutique Store Preview
            </h4>
            
            <div className="relative bg-parchment-light rounded-2xl border-2 border-cocoa-900/15 p-5 text-center shadow-soft overflow-hidden space-y-3">
              <RibbonBow className="w-8 h-4 text-cocoa-900 mx-auto" />
              
              <div className="inline-flex items-center gap-1 bg-blush-200 text-cocoa-950 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-blush-700" />
                <span>{benefitPreview}</span>
              </div>

              <h4 className="font-serif text-lg text-cocoa-950 font-normal leading-snug">
                {title || "Offer Title Preview"}
              </h4>

              <p className="text-cocoa-800/85 text-xs line-clamp-2 leading-relaxed">
                {shortDescription || description || "Offer description preview here..."}
              </p>

              <div className="pt-2">
                <div className="inline-block px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 shadow-soft">
                  Enquire on WhatsApp
                </div>
              </div>

              {endAt && (
                <div className="text-[10px] text-cocoa-700/80 pt-1">
                  Available until {new Date(endAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        defaultCategory="offers"
        currentValue={mediaModalTarget === "banner" ? bannerImage : ogImage}
        title={
          mediaModalTarget === "banner"
            ? "Choose Offer Banner Image"
            : "Choose Social Sharing (OG) Image"
        }
        onSelect={(media) => {
          if (mediaModalTarget === "banner") {
            setBannerImage(media.url);
          } else {
            setOgImage(media.url);
          }
        }}
      />
    </form>
  );
}
