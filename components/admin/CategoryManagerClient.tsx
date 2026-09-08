"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Category, Product } from "@/types/product";
import { slugify } from "@/lib/data/adminStore";
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";

interface CategoryManagerClientProps {
  initialCategories: Category[];
  products: Product[];
}

export default function CategoryManagerClient({
  initialCategories,
  products,
}: CategoryManagerClientProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  // Modal / Form state
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Delete state
  const [deleteCandidate, setDeleteCandidate] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Open modal for Create
  const handleOpenCreate = () => {
    setIsEditing(true);
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setSortOrder(categories.length + 1);
    setError("");
  };

  // Open modal for Edit
  const handleOpenEdit = (c: Category) => {
    setIsEditing(true);
    setEditingId(c.id);
    setName(c.name);
    setSlug(c.slug);
    setDescription(c.description || "");
    setSortOrder(c.sortOrder || 1);
    setError("");
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingId) {
      setSlug(slugify(val));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");

    const payload: Partial<Category> = {
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      description: description.trim(),
      sortOrder: Number(sortOrder) || 1,
    };

    try {
      const endpoint = editingId
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save category.");
      } else {
        if (editingId) {
          setCategories((prev) =>
            prev.map((c) => (c.id === editingId ? data.category : c))
          );
        } else {
          setCategories((prev) => [...prev, data.category]);
        }
        setIsEditing(false);
        router.refresh();
      }
    } catch {
      setError("Network error while saving category.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteCandidate) return;

    // Safety guard check in UI
    const count = products.filter((p) => p.categoryId === deleteCandidate.id).length;
    if (count > 0) {
      setDeleteError(
        `Cannot delete: This category currently contains ${count} brownies. Reassign or delete them first.`
      );
      return;
    }

    setDeleting(true);
    setDeleteError("");

    try {
      const res = await fetch(`/api/admin/categories/${deleteCandidate.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || "Failed to delete category.");
      } else {
        setCategories((prev) => prev.filter((c) => c.id !== deleteCandidate.id));
        setDeleteCandidate(null);
        router.refresh();
      }
    } catch {
      setDeleteError("Failed to delete category.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl font-semibold text-cocoa-950">
            Category Collections
          </h2>
          <p className="text-xs text-cocoa-700/80">
            Organize brownies into distinct customer collections on the public shop
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="bg-cream-50 rounded-2xl border border-cocoa-900/10 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream-100/60 border-b border-cocoa-900/10 text-[10px] font-bold uppercase tracking-wider text-cocoa-700/80">
                <th className="py-3 px-4">Collection</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-center">Brownies</th>
                <th className="py-3 px-4 text-center">Priority</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-900/5 text-xs">
              {categories.map((cat) => {
                const brownieCount = products.filter(
                  (p) => p.categoryId === cat.id
                ).length;

                return (
                  <tr
                    key={cat.id}
                    className="hover:bg-cream-100/40 transition-colors group"
                  >
                    {/* Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-cocoa-950">
                        {cat.name}
                      </div>
                    </td>

                    {/* Slug */}
                    <td className="py-3.5 px-4 text-cocoa-700 font-mono text-[11px]">
                      {cat.slug}
                    </td>

                    {/* Description */}
                    <td className="py-3.5 px-4 text-cocoa-800/80 max-w-xs truncate">
                      {cat.description || "—"}
                    </td>

                    {/* Product count */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-parchment-medium/60 border border-cocoa-900/10 text-[11px] font-medium text-cocoa-900">
                        {brownieCount} {brownieCount === 1 ? "brownie" : "brownies"}
                      </span>
                    </td>

                    {/* Sort Order */}
                    <td className="py-3.5 px-4 text-center font-mono text-cocoa-700">
                      {cat.sortOrder}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(cat)}
                          className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors"
                          title="Edit category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            setDeleteCandidate(cat);
                            setDeleteError("");
                          }}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-700 hover:text-rose-900 transition-colors"
                          title="Delete category"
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
      </div>

      {/* Add/Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-cocoa-950/60 backdrop-blur-xs"
            onClick={() => !saving && setIsEditing(false)}
          />
          <div className="relative bg-cream-50 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-cocoa-900/15 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-lg font-semibold text-cocoa-950">
                {editingId ? "Edit Category" : "New Category"}
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1 text-cocoa-700 hover:text-cocoa-950"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-blush-50 border border-blush-200 text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  Category Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Signature Classics"
                  required
                  autoFocus
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="signature-classics"
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-4 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief summary for collection filters and headers..."
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl p-3 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  Display Order Priority
                </label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  min="1"
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 font-mono focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                  className="px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-cocoa-800 bg-parchment-medium/50 hover:bg-parchment-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-colors shadow-soft disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingId ? "Update Category" : "Create Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal with Safety Guard */}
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
                Delete Category?
              </h3>
              <p className="text-xs text-cocoa-800/80 leading-relaxed">
                Are you sure you want to delete <strong className="text-cocoa-950">{deleteCandidate.name}</strong>?
              </p>
            </div>

            {deleteError && (
              <div className="p-3.5 rounded-xl bg-blush-50 border border-blush-200 text-rose-800 text-xs leading-relaxed text-center">
                {deleteError}
              </div>
            )}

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
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
