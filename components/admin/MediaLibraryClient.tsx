"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { SelectDropdown } from "@/components/ui/SelectDropdown";
import {
  UploadCloud,
  Search,
  Trash2,
  Edit2,
  Copy,
  Check,
  AlertTriangle,
  ExternalLink,
  X,
  Loader2,
  FileImage,
  Layers,
  ArrowUpDown,
  AlertCircle,
} from "lucide-react";
import { MediaItem, MediaCategory, MediaUsage } from "@/types/media";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface MediaLibraryClientProps {
  initialItems?: MediaItem[];
}

const CATEGORIES: { label: string; value: MediaCategory | "all" }[] = [
  { label: "All Media", value: "all" },
  { label: "Products", value: "products" },
  { label: "Homepage", value: "homepage" },
  { label: "Offers", value: "offers" },
  { label: "Branding", value: "branding" },
  { label: "General", value: "general" },
];

export default function MediaLibraryClient({ initialItems = [] }: MediaLibraryClientProps) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [loading, setLoading] = useState(initialItems.length === 0);
  const [selectedCategory, setSelectedCategory] = useState<MediaCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name" | "size">("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Upload state
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Detail / Edit modal state
  const [activeItem, setActiveItem] = useState<MediaItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAltText, setEditAltText] = useState("");
  const [editCategory, setEditCategory] = useState<MediaCategory>("general");
  const [savingMeta, setSavingMeta] = useState(false);
  const [activeItemUsage, setActiveItemUsage] = useState<MediaUsage[]>([]);
  const [loadingUsage, setLoadingUsage] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Delete guard modal state
  const [deleteCandidate, setDeleteCandidate] = useState<MediaItem | null>(null);
  const [deleteCandidateUsage, setDeleteCandidateUsage] = useState<MediaUsage[]>([]);
  const [checkingDeleteUsage, setCheckingDeleteUsage] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      params.set("sortBy", sortBy);
      params.set("page", String(page));

      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.items)) {
        setItems(data.items);
        if (data.pagination) {
          setTotalPages(Math.max(1, Number(data.pagination.totalPages) || 1));
          setTotalItems(Number(data.pagination.total) || data.items.length);
        } else {
          setTotalPages(1);
          setTotalItems(data.items.length);
        }
      } else {
        setUploadError(data.error || data.message || "Failed to load media items.");
      }
    } catch (err) {
      console.error("Failed to load media items", err);
      setUploadError("Failed to load media items. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery, sortBy, page]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMedia();
  };

  const validateAndUploadFile = async (file: File) => {
    // Validate size <= 5MB
    if (file.size > 5 * 1024 * 1024) {
      setUploadError(`File "${file.name}" exceeds the 5MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`);
      return;
    }

    // Validate format
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type.toLowerCase())) {
      setUploadError(`File "${file.name}" is not a supported format. Please upload JPG, PNG, or WEBP.`);
      return;
    }

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", selectedCategory === "all" ? "general" : selectedCategory);
    formData.append("title", file.name.replace(/\.[^/.]+$/, ""));
    formData.append("altText", file.name.replace(/\.[^/.]+$/, ""));

    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.item) {
        setItems((prev) => [data.item, ...prev]);
      } else {
        setUploadError(data.message || "Upload failed.");
      }
    } catch (err) {
      console.error("Upload error", err);
      setUploadError("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await validateAndUploadFile(e.dataTransfer.files[0]);
    }
  };

  // Open item detail
  const handleOpenDetail = async (item: MediaItem) => {
    setActiveItem(item);
    setEditTitle(item.title);
    setEditAltText(item.altText || "");
    setEditCategory(item.category);
    setCopiedUrl(false);
    setLoadingUsage(true);

    try {
      const res = await fetch(`/api/admin/media/${item.id}`);
      const data = await res.json();
      if (data.success && data.usage) {
        setActiveItemUsage(data.usage);
      } else {
        setActiveItemUsage([]);
      }
    } catch {
      setActiveItemUsage([]);
    } finally {
      setLoadingUsage(false);
    }
  };

  const handleSaveMetadata = async () => {
    if (!activeItem) return;
    setSavingMeta(true);
    try {
      const res = await fetch(`/api/admin/media/${activeItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          altText: editAltText,
          category: editCategory,
        }),
      });
      const data = await res.json();
      if (data.success && data.item) {
        setItems((prev) =>
          prev.map((it) => (it.id === activeItem.id ? data.item : it))
        );
        setActiveItem(data.item);
      }
    } catch (err) {
      console.error("Failed to update metadata", err);
    } finally {
      setSavingMeta(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // Delete flow with usage check
  const handleInitiateDelete = async (item: MediaItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDeleteCandidate(item);
    setCheckingDeleteUsage(true);
    setDeleteError(null);

    try {
      const res = await fetch(`/api/admin/media/${item.id}`);
      const data = await res.json();
      if (data.success && data.usage) {
        setDeleteCandidateUsage(data.usage);
      } else {
        setDeleteCandidateUsage([]);
      }
    } catch {
      setDeleteCandidateUsage([]);
    } finally {
      setCheckingDeleteUsage(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch(`/api/admin/media/${deleteCandidate.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => prev.filter((it) => it.id !== deleteCandidate.id));
        if (activeItem?.id === deleteCandidate.id) {
          setActiveItem(null);
        }
        setDeleteCandidate(null);
      } else {
        setDeleteError(data.message || "Cannot delete image while in use.");
      }
    } catch (err) {
      console.error("Delete error", err);
      setDeleteError("Failed to delete image.");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-cocoa-950">
            Media Library
          </h1>
          <p className="text-xs sm:text-sm text-cocoa-700 mt-1">
            Upload, organize, and manage images for brownies, offers, homepage showcases, and branding.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 transition-colors shadow-soft text-xs sm:text-sm font-medium cursor-pointer self-start sm:self-auto disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UploadCloud className="w-4 h-4 text-cream-200" />
          )}
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
        </button>
      </div>

      {/* Upload Drag & Drop Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 md:p-8 text-center transition-all cursor-pointer ${
          isDragging
            ? "border-cocoa-900 bg-parchment-medium/50 scale-[1.005]"
            : "border-cocoa-900/20 bg-cream-50/50 hover:bg-cream-100/50 hover:border-cocoa-900/40"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) validateAndUploadFile(f);
          }}
          className="hidden"
        />
        <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-cocoa-900/5 flex items-center justify-center text-cocoa-800">
          <UploadCloud className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-cocoa-950">
          Drag & drop your image here, or <span className="text-caramel-600 underline">browse files</span>
        </p>
        <p className="text-xs text-cocoa-600 mt-1">
          Supports JPG, JPEG, PNG, WEBP &bull; Max file size 5MB
        </p>
      </div>

      {uploadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <div className="flex-1">{uploadError}</div>
          <button
            onClick={() => setUploadError(null)}
            className="text-rose-600 hover:text-rose-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters, Search & Sort Bar */}
      <div className="bg-cream-50 p-4 rounded-2xl border border-cocoa-900/10 flex flex-col md:flex-row gap-3 items-center justify-between shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.value
                  ? "bg-cocoa-900 text-cream-50 shadow-xs"
                  : "text-cocoa-800 hover:bg-parchment-medium/50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search and Sort controls */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-cocoa-600" />
            <input
              type="text"
              placeholder="Search by title or alt text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 placeholder:text-cocoa-600 focus:outline-none focus:border-cocoa-900 focus:ring-1 focus:ring-cocoa-900"
            />
          </form>

          <div className="flex items-center gap-1.5 text-xs text-cocoa-700">
            <SelectDropdown
              value={sortBy}
              onChange={(val) => setSortBy(val as "newest" | "oldest" | "name" | "size")}
              variant="compact"
              ariaLabel="Sort media assets"
              leadingIcon={<ArrowUpDown className="w-3.5 h-3.5" />}
              options={[
                { value: "newest", label: "Newest First" },
                { value: "oldest", label: "Oldest First" },
                { value: "name", label: "Name (A-Z)" },
                { value: "size", label: "Size (Largest)" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-cocoa-600">
          <Loader2 className="w-8 h-8 animate-spin text-cocoa-800" />
          <p className="text-sm font-medium">Loading media assets...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-cream-50 rounded-2xl border border-cocoa-900/10 p-12 text-center text-cocoa-700">
          <FileImage className="w-12 h-12 mx-auto mb-3 opacity-40 text-cocoa-800" />
          <h3 className="font-serif text-lg font-semibold text-cocoa-950">No images found</h3>
          <p className="text-xs sm:text-sm text-cocoa-600 mt-1 max-w-md mx-auto">
            {searchQuery
              ? `No media items match "${searchQuery}". Try a different keyword.`
              : "No media items in this category yet. Upload your first image above."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => handleOpenDetail(item)}
              className="group relative bg-cream-50 rounded-xl border border-cocoa-900/10 overflow-hidden cursor-pointer transition-all hover:border-cocoa-900/40 hover:shadow-soft flex flex-col"
            >
              {/* Image Preview */}
              <div className="relative aspect-square bg-cream-100 overflow-hidden">
                <BoutiqueImage
                  src={item.url}
                  alt={item.altText || item.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
                />

                {/* Format and Size pill */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-cocoa-950/75 backdrop-blur-xs text-[10px] font-mono text-cream-100 uppercase tracking-wider">
                  {item.format}
                </div>

                {/* Quick actions hover overlay */}
                <div className="absolute inset-0 bg-cocoa-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetail(item);
                    }}
                    title="Edit Metadata"
                    className="w-8 h-8 rounded-lg bg-cream-50 text-cocoa-900 hover:bg-cream-100 flex items-center justify-center shadow-md transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleInitiateDelete(item, e)}
                    title="Delete Image"
                    className="w-8 h-8 rounded-lg bg-rose-600 text-cream-50 hover:bg-rose-700 flex items-center justify-center shadow-md transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Meta */}
              <div className="p-3 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-cocoa-950 truncate" title={item.title}>
                    {item.title}
                  </p>
                  <p className="text-[10px] text-cocoa-600 mt-0.5">
                    {item.width} × {item.height} &bull; {formatFileSize(item.size)}
                  </p>
                </div>
                <div className="mt-2 pt-2 border-t border-cocoa-900/5 flex items-center justify-between">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-parchment-medium/60 text-cocoa-800 capitalize">
                    {item.category}
                  </span>
                  <span className="text-[10px] text-cocoa-600">
                    {new Date(item.uploadedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 border-t border-cocoa-900/10 text-xs text-cocoa-700">
          <span>
            Page {page} of {totalPages} ({totalItems} items)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-cocoa-900/15 bg-cream-50 hover:bg-cream-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-cocoa-900/15 bg-cream-50 hover:bg-cream-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* IMAGE DETAIL / METADATA DRAWER / MODAL */}
      {/* ========================================================================= */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-cream-50 rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col border border-cocoa-900/15 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-cocoa-900/10 flex items-center justify-between bg-parchment-light/60">
              <div className="flex items-center gap-2.5">
                <FileImage className="w-5 h-5 text-cocoa-800" />
                <h3 className="font-serif text-lg font-semibold text-cocoa-950">Image Details</h3>
              </div>
              <button
                onClick={() => setActiveItem(null)}
                className="p-1.5 rounded-lg text-cocoa-600 hover:text-cocoa-900 hover:bg-cocoa-900/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Image Preview and specs */}
              <div className="space-y-4">
                <div className="relative aspect-square rounded-xl overflow-hidden border border-cocoa-900/15 bg-cream-100 shadow-inner">
                  <BoutiqueImage
                    src={activeItem.url}
                    alt={activeItem.altText || activeItem.title}
                    fill
                    className="object-contain"
                  />
                </div>

                <div className="bg-cream-100/60 rounded-xl p-3 border border-cocoa-900/10 space-y-1.5 text-xs text-cocoa-800">
                  <div className="flex justify-between">
                    <span className="text-cocoa-600">Dimensions:</span>
                    <span className="font-mono font-medium">{activeItem.width} × {activeItem.height} px</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cocoa-600">File Size:</span>
                    <span className="font-mono font-medium">{formatFileSize(activeItem.size)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cocoa-600">Format:</span>
                    <span className="font-mono uppercase font-medium">{activeItem.format}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cocoa-600">Uploaded:</span>
                    <span>{new Date(activeItem.uploadedAt).toLocaleString()}</span>
                  </div>
                </div>

                {/* Copy URL & Open link */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyUrl(activeItem.url)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-cocoa-900/20 bg-cream-50 hover:bg-cream-100 text-cocoa-900 text-xs font-medium transition-colors cursor-pointer"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? "Copied URL!" : "Copy Image URL"}</span>
                  </button>
                  <a
                    href={activeItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl border border-cocoa-900/20 bg-cream-50 hover:bg-cream-100 text-cocoa-800 transition-colors"
                    title="Open Full Image in New Tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Right Column: Metadata form and Usage info */}
              <div className="space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                      Image Title / Label
                    </label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 focus:outline-none focus:border-cocoa-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                      Alt Text (SEO & Accessibility)
                    </label>
                    <input
                      type="text"
                      value={editAltText}
                      onChange={(e) => setEditAltText(e.target.value)}
                      placeholder="Descriptive text for screen readers..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 focus:outline-none focus:border-cocoa-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-cocoa-900 mb-1">
                      Category
                    </label>
                    <SelectDropdown
                      value={editCategory}
                      onChange={(val) => setEditCategory(val as MediaCategory)}
                      variant="field"
                      ariaLabel="Media asset category"
                      options={[
                        { value: "products", label: "Products" },
                        { value: "homepage", label: "Homepage" },
                        { value: "offers", label: "Offers" },
                        { value: "branding", label: "Branding" },
                        { value: "general", label: "General" },
                      ]}
                    />
                  </div>

                  {/* Where is this image used */}
                  <div className="pt-2 border-t border-cocoa-900/10">
                    <label className="block text-xs font-semibold text-cocoa-900 mb-2 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-cocoa-700" />
                      <span>Current Site Usage</span>
                    </label>

                    {loadingUsage ? (
                      <div className="p-3 bg-cream-100/50 rounded-xl text-xs text-cocoa-600 flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Checking references across site...</span>
                      </div>
                    ) : activeItemUsage.length === 0 ? (
                      <div className="p-3 bg-cream-100/50 rounded-xl text-xs text-cocoa-600">
                        Not currently used in any products, offers, or homepage sections.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {activeItemUsage.map((u, i) => (
                          <div
                            key={i}
                            className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/60 text-xs text-cocoa-900 flex items-start gap-2"
                          >
                            <span className="w-2 h-2 rounded-full bg-amber-500 mt-1 flex-shrink-0" />
                            <div>
                              <p className="font-semibold text-cocoa-950">{u.referenceName}</p>
                              <p className="text-[10px] text-cocoa-700 capitalize">
                                {u.type} &bull; {u.field}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 border-t border-cocoa-900/10 flex items-center justify-between gap-3">
                  <button
                    onClick={() => handleInitiateDelete(activeItem)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Image</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveItem(null)}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-cocoa-800 hover:bg-cocoa-900/5 transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleSaveMetadata}
                      disabled={savingMeta}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 transition-colors shadow-soft cursor-pointer disabled:opacity-50"
                    >
                      {savingMeta ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      <span>{savingMeta ? "Saving..." : "Save Changes"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE IMAGE SAFETY CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-cream-50 rounded-2xl shadow-xl w-full max-w-md border border-cocoa-900/15 overflow-hidden p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                deleteCandidateUsage.length > 0 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
              }`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-lg font-semibold text-cocoa-950">
                  {deleteCandidateUsage.length > 0 ? "Image Is Currently In Use" : "Delete Image?"}
                </h3>
                <p className="text-xs text-cocoa-700 mt-1">
                  {deleteCandidate.title}
                </p>
              </div>
            </div>

            {checkingDeleteUsage ? (
              <div className="p-4 bg-cream-100/50 rounded-xl flex items-center justify-center gap-2 text-xs text-cocoa-700">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Checking references across site...</span>
              </div>
            ) : deleteCandidateUsage.length > 0 ? (
              <div className="space-y-3">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
                  <p className="font-medium">
                    This image cannot be deleted because it is active in <strong>{deleteCandidateUsage.length}</strong> location(s):
                  </p>
                  <ul className="mt-2 space-y-1 list-disc list-inside">
                    {deleteCandidateUsage.map((u, i) => (
                      <li key={i}>
                        <strong className="text-cocoa-950">{u.referenceName}</strong> ({u.type})
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-cocoa-600">
                  Please replace or remove this image in the associated product, offer, or homepage section before deleting it.
                </p>
              </div>
            ) : (
              <p className="text-xs text-cocoa-700">
                Are you sure you want to permanently delete this image from your Media Library? This action cannot be undone.
              </p>
            )}

            {deleteError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                {deleteError}
              </div>
            )}

            <div className="pt-3 border-t border-cocoa-900/10 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setDeleteCandidate(null);
                  setDeleteError(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium text-cocoa-800 hover:bg-cocoa-900/5 transition-colors cursor-pointer"
              >
                {deleteCandidateUsage.length > 0 ? "Understood" : "Cancel"}
              </button>

              {deleteCandidateUsage.length === 0 && (
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting || checkingDeleteUsage}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-rose-600 text-cream-50 hover:bg-rose-700 transition-colors shadow-soft cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete Image"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
