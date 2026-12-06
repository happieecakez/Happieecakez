"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  X,
  UploadCloud,
  Search,
  Check,
  Image as ImageIcon,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { MediaItem, MediaCategory } from "@/types/media";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: { url: string; altText: string; title: string }) => void;
  currentValue?: string;
  defaultCategory?: MediaCategory | "all";
  title?: string;
}

const CATEGORIES: { label: string; value: MediaCategory | "all" }[] = [
  { label: "All Media", value: "all" },
  { label: "Products", value: "products" },
  { label: "Homepage", value: "homepage" },
  { label: "Offers", value: "offers" },
  { label: "Branding", value: "branding" },
  { label: "General", value: "general" },
];

export default function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  currentValue,
  defaultCategory = "all",
  title = "Select Image from Media Library",
}: MediaPickerModalProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<MediaCategory | "all">(defaultCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      params.set("page", String(page));

      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.items)) {
        setItems(data.items);
        setTotalPages(Math.max(1, Number(data.pagination?.totalPages) || 1));
        if (currentValue) {
          const match = data.items.find((item: MediaItem) => item.url === currentValue);
          if (match) setSelectedItem(match);
        }
      }
    } catch (err) {
      console.error("Failed to load media items", err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery, page, currentValue]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
      setSelectedItem(null);
      setUploadError(null);
    }
  }, [isOpen, fetchMedia]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMedia();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size <= 5MB
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size exceeds 5MB limit. Please choose a smaller file.");
      return;
    }

    // Validate format
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type.toLowerCase())) {
      setUploadError("Invalid file type. Supported formats: JPG, JPEG, PNG, WEBP.");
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
        setSelectedItem(data.item);
      } else {
        setUploadError(data.message || "Failed to upload image.");
      }
    } catch (err) {
      console.error("Upload error", err);
      setUploadError("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirm = () => {
    if (!selectedItem) return;
    onSelect({
      url: selectedItem.url,
      altText: selectedItem.altText || selectedItem.title,
      title: selectedItem.title,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-950/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-cream-50 rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-cocoa-900/15 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-cocoa-900/10 flex items-center justify-between bg-parchment-light/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cocoa-900 text-cream-100 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-cocoa-950">{title}</h3>
              <p className="text-xs text-cocoa-700">Choose from existing media or upload a new image</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-cocoa-600 hover:text-cocoa-900 hover:bg-cocoa-900/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Filters */}
        <div className="p-4 border-b border-cocoa-900/10 bg-cream-50/80 flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Category Tabs */}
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

          {/* Search & Upload */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cocoa-600" />
              <input
                type="text"
                placeholder="Search images..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-cocoa-900/20 bg-cream-100/50 text-cocoa-950 placeholder:text-cocoa-600 focus:outline-none focus:border-cocoa-900 focus:ring-1 focus:ring-cocoa-900"
              />
            </form>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-caramel-500 text-cream-50 hover:bg-caramel-600 shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
              <span>{uploading ? "Uploading..." : "Upload New"}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {uploadError && (
          <div className="px-6 py-2 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Gallery Content */}
        <div className="flex-1 p-6 overflow-y-auto min-h-[300px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-2 text-cocoa-600">
              <Loader2 className="w-6 h-6 animate-spin text-cocoa-800" />
              <p className="text-xs">Loading media library...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-cocoa-700">
              <ImageIcon className="w-10 h-10 mb-2 opacity-40 text-cocoa-800" />
              <p className="text-sm font-medium">No images found</p>
              <p className="text-xs text-cocoa-600 mt-1 max-w-sm">
                No media matched your category or search query. Click &quot;Upload New&quot; above to upload an image.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((item) => {
                const isSelected = selectedItem?.id === item.id || selectedItem?.url === item.url;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`group relative rounded-xl border overflow-hidden cursor-pointer transition-all aspect-square bg-cream-100 ${
                      isSelected
                        ? "border-cocoa-900 ring-2 ring-cocoa-900 shadow-md"
                        : "border-cocoa-900/10 hover:border-cocoa-900/40 hover:shadow-soft"
                    }`}
                  >
                    <BoutiqueImage
                      src={item.url}
                      alt={item.altText || item.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                    />

                    {/* Selected badge */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-cocoa-900 text-cream-50 flex items-center justify-center shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}

                    {/* Meta overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cocoa-950/80 via-cocoa-950/40 to-transparent p-2.5 pt-6 text-cream-50 opacity-90 transition-opacity">
                      <p className="text-xs font-medium truncate">{item.title}</p>
                      <div className="flex items-center justify-between text-[10px] text-cream-200/80 mt-0.5">
                        <span className="capitalize">{item.category}</span>
                        <span>{item.format.toUpperCase()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-cocoa-900/10 bg-parchment-light/40 flex items-center justify-between">
          <div className="text-xs text-cocoa-700">
            {selectedItem ? (
              <span className="truncate max-w-md inline-block">
                Selected: <strong className="text-cocoa-950">{selectedItem.title}</strong> ({selectedItem.width}×{selectedItem.height})
              </span>
            ) : (
              <span>Select an image to use</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 mr-2 text-xs text-cocoa-700">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1.5 rounded-lg border border-cocoa-900/15 hover:bg-cocoa-900/5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Prev
                </button>
                <span>
                  {page}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1.5 rounded-lg border border-cocoa-900/15 hover:bg-cocoa-900/5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-cocoa-800 hover:bg-cocoa-900/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedItem}
              className="px-5 py-2 rounded-xl text-xs font-medium bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 transition-colors shadow-soft cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Use Selected Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
