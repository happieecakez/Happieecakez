"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product, Category } from "@/types/product";
import {
  Search,
  Plus,
  Edit3,
  Copy,
  Trash2,
  ExternalLink,
  Sparkles,
  Check,
  X,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface ProductListClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export default function ProductListClient({
  initialProducts,
  categories,
}: ProductListClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "featured">("all");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Delete modal state
  const [deleteCandidate, setDeleteCandidate] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Quick toggle active / featured
  const handleToggle = async (id: string, field: "active" | "featured", currentValue: boolean) => {
    setActionLoadingId(`${id}-${field}`);
    const nextValue = !currentValue;

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: nextValue } : p))
    );

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });

      if (!res.ok) {
        // Rollback
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, [field]: currentValue } : p))
        );
        alert("Failed to update product status.");
      } else {
        router.refresh();
      }
    } catch {
      // Rollback
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, [field]: currentValue } : p))
      );
      alert("Failed to update product status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Duplicate product
  const handleDuplicate = async (id: string) => {
    setActionLoadingId(`${id}-duplicate`);
    try {
      const res = await fetch(`/api/admin/products/${id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts((prev) => [data.product, ...prev]);
        router.refresh();
      } else {
        alert(data.error || "Failed to duplicate product.");
      }
    } catch {
      alert("Failed to duplicate product.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete product
  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteCandidate.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== deleteCandidate.id));
        setDeleteCandidate(null);
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete product.");
      }
    } catch {
      alert("Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  // Filtered products
  const filteredProducts = products.filter((product) => {
    // Search query
    const matchesSearch =
      searchQuery === "" ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.slug.toLowerCase().includes(searchQuery.toLowerCase());

    // Category
    const matchesCategory =
      selectedCategory === "all" || product.categoryId === selectedCategory;

    // Status
    let matchesStatus = true;
    if (statusFilter === "active") matchesStatus = product.active !== false;
    if (statusFilter === "inactive") matchesStatus = product.active === false;
    if (statusFilter === "featured") matchesStatus = product.featured === true;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top action bar: Search & Filters */}
      <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search brownies by name, flavour, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl pl-10 pr-4 py-2 text-xs text-cocoa-950 placeholder:text-cocoa-700/50 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa-700/60 hover:text-cocoa-900"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
            >
              <option value="all">All Collections</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "inactive" | "featured")
              }
              className="bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
              <option value="featured">Featured Only</option>
            </select>

            {/* Add Brownie */}
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft"
            >
              <Plus className="w-4 h-4" />
              <span>New Brownie</span>
            </Link>
          </div>
        </div>

        {/* Active filters pill list */}
        <div className="flex items-center justify-between text-[11px] text-cocoa-700/80 pt-1 border-t border-cocoa-900/5">
          <span>
            Showing <strong className="text-cocoa-950">{filteredProducts.length}</strong> of{" "}
            <strong className="text-cocoa-950">{products.length}</strong> brownies
          </span>

          {(searchQuery || selectedCategory !== "all" || statusFilter !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setStatusFilter("all");
              }}
              className="text-cocoa-800 hover:text-cocoa-950 underline underline-offset-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-cream-50 rounded-2xl border border-cocoa-900/10 overflow-hidden shadow-xs">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-serif text-cocoa-900">No brownies match your filter.</p>
            <p className="text-xs text-cocoa-700">
              Try adjusting your search query or collection filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-100/60 border-b border-cocoa-900/10 text-[10px] font-bold uppercase tracking-wider text-cocoa-700/80">
                  <th className="py-3 px-4">Brownie</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Eggless</th>
                  <th className="py-3 px-4 text-center">Active</th>
                  <th className="py-3 px-4 text-center">Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-900/5 text-xs">
                {filteredProducts.map((product) => {
                  const isFeatured = product.featured === true;
                  const isActive = product.active !== false;
                  const categoryObj = categories.find((c) => c.id === product.categoryId);

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-cream-100/40 transition-colors group"
                    >
                      {/* Brownie Image & Title */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-cocoa-900/10 bg-parchment-medium/30">
                            <BoutiqueImage
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="44px"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-cocoa-950 group-hover:text-cocoa-800 transition-colors">
                              {product.name}
                            </div>
                            <div className="text-[10px] text-cocoa-700/60 font-mono truncate max-w-xs">
                              /{product.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 text-cocoa-800">
                        <span className="px-2 py-0.5 rounded-full bg-parchment-medium/60 border border-cocoa-900/10 text-[10px] font-medium">
                          {categoryObj?.name || product.categoryName || product.categoryId}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4">
                        {product.price !== null ? (
                          <span className="font-mono font-semibold text-cocoa-950">
                            ₹{product.price}
                          </span>
                        ) : (
                          <span className="text-[11px] text-cocoa-700 italic">
                            {product.priceLabel || "On enquiry"}
                          </span>
                        )}
                      </td>

                      {/* Eggless */}
                      <td className="py-3.5 px-4">
                        {product.egglessAvailable ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-sage-800 font-medium bg-sage-50 px-2 py-0.5 rounded-full border border-sage-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-sage-600"></span>
                            Yes
                          </span>
                        ) : (
                          <span className="text-[10px] text-cocoa-600">No</span>
                        )}
                      </td>

                      {/* Active Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggle(product.id, "active", isActive)}
                          disabled={actionLoadingId === `${product.id}-active`}
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg transition-all ${
                            isActive
                              ? "bg-sage-100 text-sage-800 border border-sage-200 hover:bg-sage-200"
                              : "bg-parchment-medium text-cocoa-600 border border-cocoa-900/10 hover:bg-parchment-medium/80"
                          }`}
                          title={isActive ? "Active (Live in store)" : "Inactive (Hidden)"}
                        >
                          {actionLoadingId === `${product.id}-active` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : isActive ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <X className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>

                      {/* Featured Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggle(product.id, "featured", isFeatured)}
                          disabled={actionLoadingId === `${product.id}-featured`}
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg transition-all ${
                            isFeatured
                              ? "bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200"
                              : "bg-parchment-medium/40 text-cocoa-400 border border-cocoa-900/10 hover:bg-parchment-medium"
                          }`}
                          title={isFeatured ? "Featured on homepage" : "Not featured"}
                        >
                          {actionLoadingId === `${product.id}-featured` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Live preview */}
                          <a
                            href={`/brownies/${product.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors"
                            title="View public page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          {/* Edit */}
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors"
                            title="Edit product"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </Link>

                          {/* Duplicate */}
                          <button
                            onClick={() => handleDuplicate(product.id)}
                            disabled={actionLoadingId === `${product.id}-duplicate`}
                            className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors cursor-pointer disabled:opacity-50"
                            title="Duplicate as inactive draft"
                          >
                            {actionLoadingId === `${product.id}-duplicate` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setDeleteCandidate(product)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-700 hover:text-rose-900 transition-colors cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-cocoa-950/60 backdrop-blur-xs"
            onClick={() => !deleting && setDeleteCandidate(null)}
          />
          <div className="relative bg-cream-50 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-cocoa-900/15 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-serif text-xl font-semibold text-cocoa-950">
                Delete Brownie?
              </h3>
              <p className="text-xs text-cocoa-800/80 leading-relaxed">
                Are you sure you want to delete <strong className="text-cocoa-950">{deleteCandidate.name}</strong>?
                This will remove it from your catalogue and public browsing immediately.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                disabled={deleting}
                className="px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-800 bg-parchment-medium/50 hover:bg-parchment-medium transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-rose-700 hover:bg-rose-800 transition-colors shadow-soft disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Brownie</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
