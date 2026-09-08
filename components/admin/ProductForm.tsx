"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Product, Category } from "@/types/product";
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
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface ProductFormProps {
  initialProduct?: Product;
  categories: Category[];
  mode: "create" | "edit";
}

const COMMON_WEIGHTS = ["Box of 4", "Box of 6", "Box of 9", "500g", "1kg", "Assorted Platter"];

export default function ProductForm({
  initialProduct,
  categories,
  mode,
}: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Form states
  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === "edit");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId || (categories[0]?.id ?? "classic")
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [image, setImage] = useState(
    initialProduct?.image ||
      "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80"
  );
  const [galleryText, setGalleryText] = useState(
    initialProduct?.gallery?.join("\n") || initialProduct?.image || ""
  );
  const [isPriceOnEnquiry, setIsPriceOnEnquiry] = useState(
    initialProduct?.price === null || initialProduct?.price === undefined
  );
  const [price, setPrice] = useState<string>(
    initialProduct?.price !== null && initialProduct?.price !== undefined
      ? String(initialProduct.price)
      : ""
  );
  const [priceLabel, setPriceLabel] = useState(
    initialProduct?.priceLabel || "Price on enquiry"
  );
  const [weights, setWeights] = useState<string[]>(
    initialProduct?.weights || ["500g", "1kg"]
  );
  const [customWeight, setCustomWeight] = useState("");
  const [flavoursText, setFlavoursText] = useState(
    initialProduct?.flavours?.join(", ") || ""
  );
  const [egglessAvailable, setEgglessAvailable] = useState(
    initialProduct?.egglessAvailable ?? true
  );
  const [customizable, setCustomizable] = useState(
    initialProduct?.customizable ?? false
  );
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [active, setActive] = useState(initialProduct?.active ?? true);
  const [sortOrder, setSortOrder] = useState<number>(
    initialProduct?.sortOrder ?? 1
  );
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaModalTarget, setMediaModalTarget] = useState<"cover" | "gallery" | "og">("cover");

  // Phase 9 SEO states
  const [seoTitle, setSeoTitle] = useState(initialProduct?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialProduct?.seoDescription || "");
  const [seoKeywords, setSeoKeywords] = useState(initialProduct?.seoKeywords || "");
  const [ogTitle, setOgTitle] = useState(initialProduct?.ogTitle || "");
  const [ogDescription, setOgDescription] = useState(initialProduct?.ogDescription || "");
  const [ogImage, setOgImage] = useState(initialProduct?.ogImage || "");
  const [canonicalUrl, setCanonicalUrl] = useState(initialProduct?.canonicalUrl || "");
  const [noindex, setNoindex] = useState(Boolean(initialProduct?.noindex));
  const [showSeoSection, setShowSeoSection] = useState(false);

  // Auto-slug update when name changes (if not manually edited)
  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  // Toggle weight selection
  const toggleWeight = (w: string) => {
    if (weights.includes(w)) {
      setWeights(weights.filter((item) => item !== w));
    } else {
      setWeights([...weights, w]);
    }
  };

  // Add custom weight
  const handleAddCustomWeight = () => {
    if (customWeight.trim() && !weights.includes(customWeight.trim())) {
      setWeights([...weights, customWeight.trim()]);
      setCustomWeight("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!image.trim()) {
      setError("Primary image URL is required.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    const galleryUrls = galleryText
      .split(/[\n,]+/)
      .map((url) => url.trim())
      .filter(Boolean);

    if (!galleryUrls.includes(image.trim())) {
      galleryUrls.unshift(image.trim());
    }

    const flavoursList = flavoursText
      .split(/[,]+/)
      .map((f) => f.trim())
      .filter(Boolean);

    const finalPrice = isPriceOnEnquiry ? null : price ? Number(price) : null;
    const finalPriceLabel = isPriceOnEnquiry
      ? priceLabel.trim() || "Price on enquiry"
      : priceLabel.trim() || `₹${finalPrice}`;

    const payload: Partial<Product> = {
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      categoryId,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      image: image.trim(),
      gallery: galleryUrls,
      price: finalPrice,
      priceLabel: finalPriceLabel,
      weights,
      flavours: flavoursList,
      egglessAvailable,
      customizable,
      featured,
      active,
      sortOrder: Number(sortOrder) || 1,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
      seoKeywords: seoKeywords.trim() || undefined,
      ogTitle: ogTitle.trim() || undefined,
      ogDescription: ogDescription.trim() || undefined,
      ogImage: ogImage.trim() || undefined,
      canonicalUrl: canonicalUrl.trim() || undefined,
      noindex,
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialProduct?.id}`;

      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save product.");
      } else {
        setSuccess(true);
        if (mode === "create") {
          router.push("/admin/products");
          router.refresh();
        } else {
          router.refresh();
          setTimeout(() => setSuccess(false), 3000);
        }
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl pb-16">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-xl bg-cream-50 hover:bg-parchment-medium border border-cocoa-900/10 text-cocoa-700 hover:text-cocoa-950 transition-colors"
            title="Back to products"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa-950">
              {mode === "create" ? "Create New Brownie" : `Edit: ${initialProduct?.name}`}
            </h2>
            <p className="text-xs text-cocoa-700/80">
              {mode === "create"
                ? "Add a fresh flavour to your public catalogue"
                : "Modify pricing, options, imagery, and showcase status"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {mode === "edit" && initialProduct && (
            <a
              href={`/brownies/${initialProduct.slug}`}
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
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{mode === "create" ? "Publish Brownie" : "Save Changes"}</span>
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
          <span>Product updated successfully! Changes are live on the storefront.</span>
        </div>
      )}

      {/* Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Main Product Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Basic Identity */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              1. Brownie Identity
            </h3>

            {/* Product Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-name"
                className="block text-xs font-semibold text-cocoa-900"
              >
                Brownie Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="product-name"
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g., Classic Belgian Fudge Brownie"
                required
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all font-medium"
              />
            </div>

            {/* Slug and Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-slug"
                  className="block text-xs font-semibold text-cocoa-900"
                >
                  URL Slug
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cocoa-700/40 text-[11px] font-mono select-none">
                    /brownies/
                  </span>
                  <input
                    id="product-slug"
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setSlugManuallyEdited(true);
                    }}
                    placeholder="classic-belgian-fudge"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl pl-22 pr-4 py-2.5 text-xs text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="product-category"
                  className="block text-xs font-semibold text-cocoa-900"
                >
                  Category Collection <span className="text-rose-600">*</span>
                </label>
                <select
                  id="product-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Short Description */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-short-desc"
                className="block text-xs font-semibold text-cocoa-900"
              >
                Short Summary (Card Preview)
              </label>
              <input
                id="product-short-desc"
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Crisp crinkly top with an intensely gooey Belgian chocolate core."
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
              />
            </div>

            {/* Full Artisanal Description */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-desc"
                className="block text-xs font-semibold text-cocoa-900"
              >
                Detailed Artisanal Description
              </label>
              <textarea
                id="product-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe tasting notes, slow-baking process, premium cocoa sourcing, and serving suggestions..."
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl p-4 text-xs text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all leading-relaxed"
              />
            </div>
          </div>

          {/* Card: Pricing & Packaging */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              2. Pricing & Packaging Options
            </h3>

            {/* Price on enquiry switch */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-parchment-light/70 border border-cocoa-900/10">
              <div>
                <div className="text-xs font-semibold text-cocoa-950">
                  Price on Enquiry
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  Enable for customized orders, festive hampers, or variable pricing.
                </div>
              </div>
              <input
                type="checkbox"
                checked={isPriceOnEnquiry}
                onChange={(e) => setIsPriceOnEnquiry(e.target.checked)}
                className="w-4 h-4 accent-cocoa-900 rounded cursor-pointer"
              />
            </div>

            {/* Price & Label inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {!isPriceOnEnquiry && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="product-price"
                    className="block text-xs font-semibold text-cocoa-900"
                  >
                    Base Price (₹)
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="350"
                    min="0"
                    step="10"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="product-price-label"
                  className="block text-xs font-semibold text-cocoa-900"
                >
                  Price Display Label
                </label>
                <input
                  id="product-price-label"
                  type="text"
                  value={priceLabel}
                  onChange={(e) => setPriceLabel(e.target.value)}
                  placeholder={
                    isPriceOnEnquiry
                      ? "Price on enquiry"
                      : price
                      ? `₹${price}`
                      : "Starting at ₹350"
                  }
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                />
              </div>
            </div>

            {/* Weights / Packaging Options */}
            <div className="space-y-2 pt-2 border-t border-cocoa-900/10">
              <label className="block text-xs font-semibold text-cocoa-900">
                Available Portions / Weights
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_WEIGHTS.map((w) => {
                  const selected = weights.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => toggleWeight(w)}
                      className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                        selected
                          ? "bg-cocoa-900 text-cream-50 shadow-xs"
                          : "bg-parchment-light border border-cocoa-900/15 text-cocoa-800 hover:bg-parchment-medium"
                      }`}
                    >
                      {selected ? `✓ ${w}` : `+ ${w}`}
                    </button>
                  );
                })}
              </div>

              {/* Custom weight adder */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Or enter custom weight (e.g. 750g)..."
                  value={customWeight}
                  onChange={(e) => setCustomWeight(e.target.value)}
                  className="flex-1 bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                />
                <button
                  type="button"
                  onClick={handleAddCustomWeight}
                  className="px-3 py-2 rounded-xl bg-parchment-medium/70 hover:bg-parchment-medium text-cocoa-900 text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Flavours list */}
            <div className="space-y-1.5 pt-2 border-t border-cocoa-900/10">
              <label
                htmlFor="product-flavours"
                className="block text-xs font-semibold text-cocoa-900"
              >
                Flavour Tags (comma-separated)
              </label>
              <input
                id="product-flavours"
                type="text"
                value={flavoursText}
                onChange={(e) => setFlavoursText(e.target.value)}
                placeholder="e.g. Belgian Dark, Sea Salt Caramel, Nutella Swirl"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
              />
            </div>
          </div>

          {/* Card: Imagery */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              3. Brownie Photography & Gallery
            </h3>

            {/* Primary Image */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="product-image"
                  className="block text-xs font-semibold text-cocoa-900"
                >
                  Cover Image URL <span className="text-rose-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMediaModalTarget("cover");
                    setMediaModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Choose from Media Library</span>
                </button>
              </div>
              <div className="flex gap-3 items-center">
                <input
                  id="product-image"
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  required
                  className="flex-1 bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2.5 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all font-mono"
                />
                {image && (
                  <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-cocoa-900/10 shrink-0 bg-parchment-medium">
                    <BoutiqueImage
                      src={image}
                      alt="Cover preview"
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Gallery Images */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="product-gallery"
                  className="block text-xs font-semibold text-cocoa-900"
                >
                  Additional Gallery Image URLs (one per line)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMediaModalTarget("gallery");
                    setMediaModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-caramel-600 hover:text-caramel-700 font-medium cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Add from Media Library</span>
                </button>
              </div>
              <textarea
                id="product-gallery"
                rows={3}
                value={galleryText}
                onChange={(e) => setGalleryText(e.target.value)}
                placeholder="https://images.unsplash.com/...&#10;https://images.unsplash.com/..."
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl p-3 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
              />
            </div>
          </div>

          {/* Card: SEO & Social Sharing */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900">
                  4. Search Engine Optimization (SEO)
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
                    <label htmlFor="seo-title" className="block text-xs font-semibold text-cocoa-900">
                      SEO Page Title
                    </label>
                    <span className="text-[10px] text-cocoa-700/80">
                      {seoTitle.length} / 60 chars
                    </span>
                  </div>
                  <input
                    id="seo-title"
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder={`${name || "Product Name"} | Happiee-Cakez`}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* SEO Description */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="seo-desc" className="block text-xs font-semibold text-cocoa-900">
                      Meta Description
                    </label>
                    <span className="text-[10px] text-cocoa-700/80">
                      {seoDescription.length} / 160 chars
                    </span>
                  </div>
                  <textarea
                    id="seo-desc"
                    rows={2}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder={shortDescription || description || "Handcrafted artisanal brownie..."}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* SEO Keywords */}
                <div className="space-y-1">
                  <label htmlFor="seo-keywords" className="block text-xs font-semibold text-cocoa-900">
                    Keywords (comma-separated)
                  </label>
                  <input
                    id="seo-keywords"
                    type="text"
                    value={seoKeywords}
                    onChange={(e) => setSeoKeywords(e.target.value)}
                    placeholder="nutella brownie, chocolate swirl, fudge brownie"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Social Share Title */}
                <div className="space-y-1">
                  <label htmlFor="og-title" className="block text-xs font-semibold text-cocoa-900">
                    Social Sharing Title (OG Title)
                  </label>
                  <input
                    id="og-title"
                    type="text"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder="Leave empty to use SEO Title"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Social Share Description */}
                <div className="space-y-1">
                  <label htmlFor="og-desc" className="block text-xs font-semibold text-cocoa-900">
                    Social Sharing Description (OG Description)
                  </label>
                  <textarea
                    id="og-desc"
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
                    <label htmlFor="og-image" className="block text-xs font-semibold text-cocoa-900">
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
                    id="og-image"
                    type="url"
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="Leave empty to use Cover Image"
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Canonical URL */}
                <div className="space-y-1">
                  <label htmlFor="canonical-url" className="block text-xs font-semibold text-cocoa-900">
                    Canonical URL Override
                  </label>
                  <input
                    id="canonical-url"
                    type="url"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder={`https://happiee-cakez.com/brownies/${slug || "product-slug"}`}
                    className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
                  />
                </div>

                {/* Noindex toggle */}
                <div className="flex items-center gap-3 pt-2 border-t border-cocoa-900/10">
                  <input
                    id="noindex-toggle"
                    type="checkbox"
                    checked={noindex}
                    onChange={(e) => setNoindex(e.target.checked)}
                    className="w-4 h-4 accent-cocoa-900 rounded cursor-pointer"
                  />
                  <div>
                    <label htmlFor="noindex-toggle" className="text-xs font-semibold text-cocoa-950 cursor-pointer block">
                      Hide from Search Engines (noindex)
                    </label>
                    <span className="text-[10px] text-cocoa-700/80">
                      Disables Google indexing for this specific brownie and excludes it from XML sitemaps.
                    </span>
                  </div>
                </div>

                {/* Live Google Search Preview */}
                <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-1 mt-3">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                    Google Search Preview
                  </span>
                  <div className="text-[11px] text-gray-600 truncate">
                    https://happiee-cakez.com &rsaquo; brownies &rsaquo; {slug || "product-slug"}
                  </div>
                  <div className="text-sm text-[#1a0dab] font-medium leading-snug line-clamp-1">
                    {seoTitle || `${name || "Product Name"} | Happiee-Cakez`}
                  </div>
                  <div className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed">
                    {seoDescription || shortDescription || description || "Handcrafted artisanal brownie baked fresh with pure chocolate..."}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Status & Controls */}
        <div className="space-y-6">
          {/* Card: Showcase & Status */}
          <div className="bg-cream-50 rounded-2xl p-6 border border-cocoa-900/10 shadow-xs space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-900 border-b border-cocoa-900/10 pb-2">
              Visibility & Flags
            </h3>

            {/* Active Switch */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-cocoa-950">
                  Active (Live in Shop)
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  Visible to public customers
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
                <div className="flex items-center gap-1.5 text-xs font-semibold text-cocoa-950">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Featured Showcase</span>
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  Spotlight on homepage
                </div>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
              />
            </div>

            {/* Eggless Available */}
            <div className="flex items-center justify-between border-t border-cocoa-900/10 pt-4">
              <div>
                <div className="text-xs font-semibold text-cocoa-950">
                  Eggless Available
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  100% vegetarian friendly
                </div>
              </div>
              <input
                type="checkbox"
                checked={egglessAvailable}
                onChange={(e) => setEgglessAvailable(e.target.checked)}
                className="w-4 h-4 accent-sage-700 rounded cursor-pointer"
              />
            </div>

            {/* Customizable */}
            <div className="flex items-center justify-between border-t border-cocoa-900/10 pt-4">
              <div>
                <div className="text-xs font-semibold text-cocoa-950">
                  Customizable
                </div>
                <div className="text-[11px] text-cocoa-700/80">
                  Allows letter or topping custom orders
                </div>
              </div>
              <input
                type="checkbox"
                checked={customizable}
                onChange={(e) => setCustomizable(e.target.checked)}
                className="w-4 h-4 accent-cocoa-900 rounded cursor-pointer"
              />
            </div>

            {/* Sort Order */}
            <div className="space-y-1.5 border-t border-cocoa-900/10 pt-4">
              <label
                htmlFor="product-sort-order"
                className="block text-xs font-semibold text-cocoa-900"
              >
                Sort Order (Priority)
              </label>
              <input
                id="product-sort-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                min="1"
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
              />
              <div className="text-[10px] text-cocoa-700/70">
                Lower numbers appear first in catalogue.
              </div>
            </div>
          </div>

          {/* Quick Preview Card */}
          <div className="bg-cream-50 rounded-2xl p-5 border border-cocoa-900/10 shadow-xs space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-cocoa-700">
              Live Card Preview
            </h4>
            <div className="rounded-xl border border-cocoa-900/10 overflow-hidden bg-cream-100/50">
              <div className="relative w-full h-36 bg-parchment-medium">
                <BoutiqueImage
                  src={image}
                  alt="Preview"
                  fill
                  className="object-cover"
                  sizes="300px"
                />
              </div>
              <div className="p-3 space-y-1">
                <div className="font-serif text-sm font-semibold text-cocoa-950 truncate">
                  {name || "Brownie Name"}
                </div>
                <div className="text-[11px] text-cocoa-800 font-mono">
                  {isPriceOnEnquiry
                    ? priceLabel || "Price on enquiry"
                    : price
                    ? `₹${price}`
                    : "Price on enquiry"}
                </div>
                <div className="flex items-center gap-2 pt-1 text-[10px]">
                  {egglessAvailable && (
                    <span className="text-sage-800 bg-sage-100 px-2 py-0.5 rounded-full">
                      Eggless
                    </span>
                  )}
                  {featured && (
                    <span className="text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      Featured
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        defaultCategory="products"
        currentValue={mediaModalTarget === "cover" ? image : undefined}
        title={
          mediaModalTarget === "cover"
            ? "Choose Product Cover Image"
            : mediaModalTarget === "og"
            ? "Choose Social Sharing (OG) Image"
            : "Add Gallery Image"
        }
        onSelect={(media) => {
          if (mediaModalTarget === "cover") {
            setImage(media.url);
          } else if (mediaModalTarget === "og") {
            setOgImage(media.url);
          } else {
            setGalleryText((prev) => (prev.trim() ? `${prev.trim()}\n${media.url}` : media.url));
          }
        }}
      />
    </form>
  );
}
