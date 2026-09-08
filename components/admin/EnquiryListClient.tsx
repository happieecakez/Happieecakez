"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Enquiry, EnquiryStatus } from "@/types/enquiry";
import { formatWhatsAppNumber } from "@/lib/whatsapp";
import {
  Search,
  MessageSquareText,
  Download,
  PhoneCall,
  Send,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface EnquiryListClientProps {
  initialEnquiries: Enquiry[];
}

const STATUS_CONFIG: Record<
  EnquiryStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  new: { label: "New Lead", bg: "bg-rose-50", text: "text-rose-800", border: "border-rose-200" },
  contacted: { label: "Contacted", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  interested: { label: "Interested", bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200" },
  confirmed: { label: "Confirmed", bg: "bg-sage-50", text: "text-sage-800", border: "border-sage-200" },
  completed: { label: "Completed", bg: "bg-cream-100", text: "text-cocoa-700", border: "border-cocoa-900/15" },
  cancelled: { label: "Cancelled", bg: "bg-zinc-100", text: "text-zinc-600", border: "border-zinc-200" },
};

export default function EnquiryListClient({
  initialEnquiries,
}: EnquiryListClientProps) {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "preferred_date" | "status">("newest");
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Quick status updater
  const handleStatusChange = async (id: string, newStatus: EnquiryStatus) => {
    setUpdatingId(id);
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
    );

    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        router.refresh();
      }
    } catch {
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter & Sort
  const filteredAndSorted = useMemo(() => {
    const cleanSearch = searchQuery.toLowerCase().trim();

    const filtered = enquiries.filter((item) => {
      const matchesSearch =
        cleanSearch === "" ||
        (item.customer_name && item.customer_name.toLowerCase().includes(cleanSearch)) ||
        (item.phone && item.phone.includes(cleanSearch)) ||
        (item.email && item.email.toLowerCase().includes(cleanSearch)) ||
        (item.message && item.message.toLowerCase().includes(cleanSearch)) ||
        (item.product_name && item.product_name.toLowerCase().includes(cleanSearch));

      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesType = typeFilter === "all" || item.enquiry_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });

    // Sorting
    return filtered.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (sortBy === "preferred_date") {
        const da = a.preferred_date ? new Date(a.preferred_date).getTime() : 0;
        const db = b.preferred_date ? new Date(b.preferred_date).getTime() : 0;
        return db - da;
      }
      if (sortBy === "status") {
        return a.status.localeCompare(b.status);
      }
      return 0;
    });
  }, [enquiries, searchQuery, statusFilter, typeFilter, sortBy]);

  // Pagination calculation
  const totalCount = filteredAndSorted.length;
  const totalPages = Math.max(Math.ceil(totalCount / pageSize), 1);
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalCount);
  const paginatedEnquiries = filteredAndSorted.slice(startIndex, endIndex);

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());

    window.open(`/api/admin/enquiries/export?${params.toString()}`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-cocoa-950">
            Customer Enquiry Pipeline
          </h2>
          <p className="text-xs text-cocoa-700/80">
            Track, contact, and confirm incoming WhatsApp customer leads.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-cream-50 hover:bg-parchment-medium border border-cocoa-900/10 text-cocoa-900 text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cocoa-800" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-cream-50 p-4 sm:p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by customer, phone, email, product, or note..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full bg-parchment-light border border-cocoa-900/15 rounded-2xl pl-10 pr-4 py-2 text-xs text-cocoa-950 placeholder:text-cocoa-700/50 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-parchment-light border border-cocoa-900/15 rounded-2xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all font-medium"
            >
              <option value="all">All Statuses ({enquiries.length})</option>
              <option value="new">New ({enquiries.filter((e) => e.status === "new").length})</option>
              <option value="contacted">Contacted ({enquiries.filter((e) => e.status === "contacted").length})</option>
              <option value="interested">Interested ({enquiries.filter((e) => e.status === "interested").length})</option>
              <option value="confirmed">Confirmed ({enquiries.filter((e) => e.status === "confirmed").length})</option>
              <option value="completed">Completed ({enquiries.filter((e) => e.status === "completed").length})</option>
              <option value="cancelled">Cancelled ({enquiries.filter((e) => e.status === "cancelled").length})</option>
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-parchment-light border border-cocoa-900/15 rounded-2xl px-3 py-2 text-xs text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all font-medium"
            >
              <option value="all">All Enquiry Types</option>
              <option value="product">Product Catalogue</option>
              <option value="custom">Custom Brownie Builder</option>
              <option value="offer">Promotional Offer</option>
              <option value="bulk">Bulk / Celebration</option>
              <option value="general">General Inquiry</option>
            </select>
          </div>
        </div>

        {/* Sort & Pagination Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-cocoa-900/5 text-xs text-cocoa-700">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-cocoa-800" />
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-transparent font-semibold text-cocoa-950 focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="preferred_date">Preferred Date</option>
              <option value="status">Status</option>
            </select>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-medium">
              Showing {totalCount > 0 ? startIndex + 1 : 0}–{endIndex} of {totalCount} enquiries
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage <= 1}
                className="p-1 rounded-lg border border-cocoa-900/10 hover:bg-parchment-medium disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs px-2">{currentPage} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage >= totalPages}
                className="p-1 rounded-lg border border-cocoa-900/10 hover:bg-parchment-medium disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-cream-50 rounded-3xl border border-cocoa-900/10 overflow-hidden shadow-xs">
        {totalCount === 0 ? (
          <div className="py-16 text-center space-y-3 px-4">
            <MessageSquareText className="w-10 h-10 text-cocoa-700/40 mx-auto" />
            <div className="space-y-1">
              <p className="font-serif text-base font-semibold text-cocoa-950">
                No customer enquiries found
              </p>
              <p className="text-xs text-cocoa-700/80 max-w-sm mx-auto">
                {searchQuery || statusFilter !== "all" || typeFilter !== "all"
                  ? "No enquiries matched your active filter criteria."
                  : "Customer enquiries will appear here as soon as orders are submitted via the website."}
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-cocoa-900/10 bg-cream-100/60 text-cocoa-700 uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Type & Details</th>
                  <th className="py-3.5 px-4">Preferred Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Received</th>
                  <th className="py-3.5 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-900/5">
                {paginatedEnquiries.map((item) => {
                  const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG.new;
                  const waNumber = item.phone ? formatWhatsAppNumber(item.phone) : "";
                  const waGreeting = encodeURIComponent(
                    `Hello ${item.customer_name || "there"}! 😊 This is Happiee-Cakez regarding your enquiry for ${
                      item.product_name || item.enquiry_type
                    }. How may we help?`
                  );

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-cream-100/50 transition-colors"
                    >
                      {/* Customer */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-cocoa-950">
                          {item.customer_name || "Guest Customer"}
                        </div>
                        {item.phone && (
                          <div className="text-[11px] text-cocoa-700 font-mono">
                            {item.phone}
                          </div>
                        )}
                        {item.email && (
                          <div className="text-[10px] text-cocoa-700/70 truncate max-w-[150px]">
                            {item.email}
                          </div>
                        )}
                      </td>

                      {/* Type & Details */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-parchment-medium text-[10px] font-bold uppercase text-cocoa-900 mb-1">
                          {item.enquiry_type}
                        </div>
                        <p className="text-cocoa-900 font-medium line-clamp-1">
                          {item.product_name || (item.customization_data as { style?: string })?.style || "Custom Order"}
                        </p>
                        {item.message && (
                          <p className="text-[11px] text-cocoa-700/80 line-clamp-1">
                            {item.message}
                          </p>
                        )}
                      </td>

                      {/* Preferred Date */}
                      <td className="py-3.5 px-4 text-cocoa-800 whitespace-nowrap">
                        {item.preferred_date ? (
                          <span className="font-medium">📅 {item.preferred_date}</span>
                        ) : (
                          <span className="text-cocoa-700/50 italic">Flexible</span>
                        )}
                      </td>

                      {/* Status Selector */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as EnquiryStatus)
                          }
                          className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-xl border ${statusInfo.bg} ${statusInfo.text} ${statusInfo.border} focus:outline-none cursor-pointer transition-all`}
                        >
                          <option value="new">New Lead</option>
                          <option value="contacted">Contacted</option>
                          <option value="interested">Interested</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Received Date */}
                      <td className="py-3.5 px-4 text-[11px] text-cocoa-700 whitespace-nowrap font-mono">
                        {new Date(item.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      {/* Quick Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {/* WhatsApp Direct */}
                          {waNumber && (
                            <a
                              href={`https://wa.me/${waNumber}?text=${waGreeting}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Chat on WhatsApp"
                              className="p-1.5 rounded-xl bg-sage-600 hover:bg-sage-700 text-cream-50 transition-colors shadow-2xs"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Phone Call */}
                          {item.phone && (
                            <a
                              href={`tel:${item.phone}`}
                              title="Call Customer"
                              className="p-1.5 rounded-xl bg-parchment-medium hover:bg-parchment-dark text-cocoa-900 transition-colors"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Manage Link */}
                          <Link
                            href={`/admin/enquiries/${item.id}`}
                            className="px-3 py-1.5 rounded-xl bg-cocoa-900 hover:bg-cocoa-800 text-cream-50 font-semibold text-[11px] transition-all shadow-2xs"
                          >
                            Details
                          </Link>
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
    </div>
  );
}
