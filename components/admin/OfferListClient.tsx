"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Offer, OfferStatus } from "@/types/offer";
import { Product } from "@/types/product";
import { getOfferStatus } from "@/lib/data/adminStore";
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
  Tag,
} from "lucide-react";
import BoutiqueImage from "@/components/ui/BoutiqueImage";

interface OfferListClientProps {
  initialOffers: Offer[];
  products: Product[];
}

const STATUS_CONFIG: Record<
  OfferStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  active: { label: "Active Live", bg: "bg-sage-50", text: "text-sage-800", border: "border-sage-300" },
  scheduled: { label: "Scheduled", bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-300" },
  expired: { label: "Ended", bg: "bg-zinc-100", text: "text-zinc-600", border: "border-zinc-300" },
  inactive: { label: "Inactive (Draft)", bg: "bg-parchment-medium", text: "text-cocoa-700", border: "border-cocoa-900/15" },
  draft: { label: "Draft", bg: "bg-parchment-medium", text: "text-cocoa-700", border: "border-cocoa-900/15" },
};

export default function OfferListClient({
  initialOffers,
  products,
}: OfferListClientProps) {
  const router = useRouter();
  const [offers, setOffers] = useState<Offer[]>(initialOffers);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Delete modal state
  const [deleteCandidate, setDeleteCandidate] = useState<Offer | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Toggle active / featured
  const handleToggle = async (id: string, field: "active" | "featured", currentValue: boolean) => {
    setActionLoadingId(`${id}-${field}`);
    const nextValue = !currentValue;

    // Optimistic
    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, [field]: nextValue } : o))
    );

    try {
      const res = await fetch(`/api/admin/offers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });

      if (!res.ok) {
        setOffers((prev) =>
          prev.map((o) => (o.id === id ? { ...o, [field]: currentValue } : o))
        );
        alert("Failed to update offer status.");
      } else {
        router.refresh();
      }
    } catch {
      setOffers((prev) =>
        prev.map((o) => (o.id === id ? { ...o, [field]: currentValue } : o))
      );
      alert("Failed to update offer status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Duplicate offer
  const handleDuplicate = async (id: string) => {
    setActionLoadingId(`${id}-duplicate`);
    try {
      const res = await fetch(`/api/admin/offers/${id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.offer) {
        setOffers((prev) => [data.offer, ...prev]);
        router.refresh();
      } else {
        alert(data.error || "Failed to duplicate offer.");
      }
    } catch {
      alert("Failed to duplicate offer.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete offer
  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/offers/${deleteCandidate.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOffers((prev) => prev.filter((o) => o.id !== deleteCandidate.id));
        setDeleteCandidate(null);
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete offer.");
      }
    } catch {
      alert("Failed to delete offer.");
    } finally {
      setDeleting(false);
    }
  };

  // Filtered offers
  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      searchQuery === "" ||
      offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.description.toLowerCase().includes(searchQuery.toLowerCase());

    const status = getOfferStatus(offer);
    let matchesStatus = true;
    if (statusFilter === "active") matchesStatus = status === "active";
    if (statusFilter === "scheduled") matchesStatus = status === "scheduled";
    if (statusFilter === "expired") matchesStatus = status === "expired";
    if (statusFilter === "inactive") matchesStatus = status === "inactive";
    if (statusFilter === "featured") matchesStatus = offer.featured === true;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Toolbar */}
      <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search promotions by title, slug, or details..."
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
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Live</option>
              <option value="scheduled">Scheduled</option>
              <option value="expired">Ended (Expired)</option>
              <option value="inactive">Inactive Drafts</option>
              <option value="featured">Featured on Homepage</option>
            </select>

            <Link
              href="/admin/offers/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft"
            >
              <Plus className="w-4 h-4" />
              <span>New Offer</span>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-cocoa-700/80 pt-1 border-t border-cocoa-900/5">
          <span>
            Showing <strong className="text-cocoa-950">{filteredOffers.length}</strong> of{" "}
            <strong className="text-cocoa-950">{offers.length}</strong> promotions
          </span>

          {(searchQuery || statusFilter !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="text-cocoa-800 hover:text-cocoa-950 underline underline-offset-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Offers Table */}
      <div className="bg-cream-50 rounded-2xl border border-cocoa-900/10 overflow-hidden shadow-xs">
        {filteredOffers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-cocoa-700/40 mx-auto" />
            <p className="text-sm font-serif text-cocoa-900">No promotions found.</p>
            <p className="text-xs text-cocoa-700">
              Create a weekend special, festival combo, or seasonal brownie offer!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-100/60 border-b border-cocoa-900/10 text-[10px] font-bold uppercase tracking-wider text-cocoa-700/80">
                  <th className="py-3 px-4">Offer</th>
                  <th className="py-3 px-4">Type & Benefit</th>
                  <th className="py-3 px-4">Applicable Brownies</th>
                  <th className="py-3 px-4">Window / Validity</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Active</th>
                  <th className="py-3 px-4 text-center">Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-900/5 text-xs">
                {filteredOffers.map((offer) => {
                  const status = getOfferStatus(offer);
                  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.inactive;
                  const isActive = offer.active !== false;
                  const isFeatured = offer.featured === true;

                  // Compute applicable products display
                  let productLabel = "All Brownies";
                  if (!offer.appliesToAll) {
                    const count = offer.applicableProductIds?.length || 0;
                    if (count === 0) {
                      productLabel = "None selected";
                    } else if (count === 1) {
                      const prod = products.find((p) => p.id === offer.applicableProductIds![0]);
                      productLabel = prod?.name || "1 Brownie";
                    } else {
                      productLabel = `${count} Brownies`;
                    }
                  }

                  // Compute discount text
                  let benefitText = "Enquiry Only";
                  if (offer.offerType === "percentage" && offer.discountValue) {
                    benefitText = `${offer.discountValue}% OFF`;
                  } else if (offer.offerType === "fixed" && offer.discountValue) {
                    benefitText = `₹${offer.discountValue} OFF`;
                  } else if (offer.offerType === "special_price") {
                    benefitText = "Special Price";
                  } else if (offer.offerType === "combo") {
                    benefitText = "Combo / Bundle";
                  }

                  return (
                    <tr
                      key={offer.id}
                      className="hover:bg-cream-100/40 transition-colors group"
                    >
                      {/* Offer Info */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-3">
                          {offer.bannerImage ? (
                            <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-cocoa-900/10 bg-parchment-medium">
                              <BoutiqueImage
                                src={offer.bannerImage}
                                alt={offer.title}
                                fill
                                className="object-cover"
                                sizes="44px"
                              />
                            </div>
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-parchment-medium/60 border border-cocoa-900/10 flex items-center justify-center shrink-0 text-cocoa-700">
                              <Sparkles className="w-4 h-4 text-amber-700" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-cocoa-950 group-hover:text-cocoa-800 transition-colors">
                              {offer.title}
                            </div>
                            <div className="text-[10px] text-cocoa-700/60 font-mono truncate">
                              /offers/{offer.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Type & Benefit */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cream-200/90 text-cocoa-900 border border-cocoa-900/10">
                          <Tag className="w-3 h-3 text-cocoa-700" />
                          <span>{benefitText}</span>
                        </span>
                      </td>

                      {/* Applicable Products */}
                      <td className="py-3.5 px-4 text-cocoa-800">
                        <span className="text-[11px] font-medium bg-parchment-medium/50 px-2.5 py-1 rounded-lg border border-cocoa-900/10">
                          {productLabel}
                        </span>
                      </td>

                      {/* Validity Period */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-cocoa-800">
                        {offer.endAt ? (
                          <div className="text-[11px] space-y-0.5">
                            <div className="text-cocoa-950 font-medium">
                              Until {new Date(offer.endAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </div>
                            {offer.startAt && (
                              <div className="text-[10px] text-cocoa-700/70">
                                From {new Date(offer.startAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-cocoa-700 italic">Always Active</span>
                        )}
                      </td>

                      {/* Computed Status Badge */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
                        >
                          {statusCfg.label}
                        </span>
                      </td>

                      {/* Active Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggle(offer.id, "active", isActive)}
                          disabled={actionLoadingId === `${offer.id}-active`}
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg transition-all ${
                            isActive
                              ? "bg-sage-100 text-sage-800 border border-sage-300 hover:bg-sage-200"
                              : "bg-parchment-medium text-cocoa-600 border border-cocoa-900/10 hover:bg-parchment-medium/80"
                          }`}
                          title={isActive ? "Active" : "Inactive (Draft)"}
                        >
                          {actionLoadingId === `${offer.id}-active` ? (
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
                          onClick={() => handleToggle(offer.id, "featured", isFeatured)}
                          disabled={actionLoadingId === `${offer.id}-featured`}
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg transition-all ${
                            isFeatured
                              ? "bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200"
                              : "bg-parchment-medium/40 text-cocoa-400 border border-cocoa-900/10 hover:bg-parchment-medium"
                          }`}
                          title={isFeatured ? "Featured on homepage" : "Not featured"}
                        >
                          {actionLoadingId === `${offer.id}-featured` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Live preview */}
                          <a
                            href={`/offers/${offer.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors"
                            title="View public offer page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          {/* Edit */}
                          <Link
                            href={`/admin/offers/${offer.id}`}
                            className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors"
                            title="Edit offer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </Link>

                          {/* Duplicate */}
                          <button
                            onClick={() => handleDuplicate(offer.id)}
                            disabled={actionLoadingId === `${offer.id}-duplicate`}
                            className="p-1.5 rounded-lg hover:bg-parchment-medium text-cocoa-700 hover:text-cocoa-950 transition-colors cursor-pointer disabled:opacity-50"
                            title="Duplicate as inactive draft"
                          >
                            {actionLoadingId === `${offer.id}-duplicate` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setDeleteCandidate(offer)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-700 hover:text-rose-900 transition-colors cursor-pointer"
                            title="Delete offer"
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

      {/* Delete Confirmation Dialog Modal */}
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
                Delete Promotion?
              </h3>
              <p className="text-xs text-cocoa-800/80 leading-relaxed">
                Are you sure you want to delete <strong className="text-cocoa-950">{deleteCandidate.title}</strong>?
                This promotion will immediately cease to be available online.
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
                <span>Delete Offer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
