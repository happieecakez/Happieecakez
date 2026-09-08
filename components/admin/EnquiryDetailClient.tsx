"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Enquiry, EnquiryStatus } from "@/types/enquiry";
import { formatWhatsAppNumber } from "@/lib/whatsapp";
import {
  ArrowLeft,
  CheckCircle2,
  Save,
  Loader2,
  AlertCircle,
  PhoneCall,
  Copy,
  Check,
  Send,
  Lock,
} from "lucide-react";

interface EnquiryDetailClientProps {
  enquiry: Enquiry;
}

const STATUS_OPTIONS: { id: EnquiryStatus; label: string; desc: string }[] = [
  { id: "new", label: "New Lead", desc: "Received from website, awaiting first contact" },
  { id: "contacted", label: "Contacted", desc: "Reached out to customer via WhatsApp or phone" },
  { id: "interested", label: "Interested", desc: "Customer discussing flavours, quantities, or customization" },
  { id: "confirmed", label: "Confirmed", desc: "Order details, preferred date, and delivery confirmed" },
  { id: "completed", label: "Completed", desc: "Brownies baked, packed, and successfully delivered" },
  { id: "cancelled", label: "Cancelled", desc: "Customer cancelled or order unavailable" },
];

export default function EnquiryDetailClient({
  enquiry,
}: EnquiryDetailClientProps) {
  const router = useRouter();
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [adminNotes, setAdminNotes] = useState<string>(
    enquiry.admin_notes || ""
  );
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedSuccess(false);

    try {
      const res = await fetch(`/api/admin/enquiries/${enquiry.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          admin_notes: adminNotes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to update enquiry.");
      } else {
        setSavedSuccess(true);
        router.refresh();
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyPhone = () => {
    if (!enquiry.phone) return;
    navigator.clipboard.writeText(enquiry.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  // WhatsApp contextual reply link
  const waNumber = enquiry.phone ? formatWhatsAppNumber(enquiry.phone) : "";
  const waContextText = encodeURIComponent(
    `Hello ${enquiry.customer_name || "there"}! 😊 This is Happiee-Cakez following up regarding your enquiry for ${
      enquiry.product_name || (enquiry.customization_data as { style?: string })?.style || "artisanal brownies"
    }. How may we help finalize your fresh batch?`
  );
  const waUrl = waNumber ? `https://wa.me/${waNumber}?text=${waContextText}` : null;

  // Customization data helper
  const customData = enquiry.customization_data as Record<string, unknown> | null;

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/enquiries"
            className="p-2.5 rounded-2xl bg-cream-50 hover:bg-parchment-medium border border-cocoa-900/10 text-cocoa-700 hover:text-cocoa-950 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-cocoa-950">
                Enquiry #{enquiry.id.slice(-8)}
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-parchment-medium text-cocoa-800 border border-cocoa-900/10">
                {enquiry.enquiry_type}
              </span>
            </div>
            <p className="text-xs text-cocoa-700/80">
              Received on{" "}
              {new Date(enquiry.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        {/* Top Quick Actions Bar */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage-600 hover:bg-sage-700 text-cream-50 text-xs font-semibold shadow-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>WhatsApp Follow-up</span>
            </a>
          )}

          {enquiry.phone && (
            <a
              href={`tel:${enquiry.phone}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream-50 hover:bg-parchment-medium border border-cocoa-900/10 text-cocoa-900 text-xs font-semibold shadow-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-cocoa-800" />
              <span>Call</span>
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Customer & Enquiry Details */}
        <div className="md:col-span-2 space-y-6">
          {/* Customer Information Card */}
          <div className="bg-cream-50 rounded-3xl border border-cocoa-900/10 p-6 space-y-4 shadow-xs">
            <h3 className="font-serif text-lg font-semibold text-cocoa-950 border-b border-cocoa-900/10 pb-3">
              Customer Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-cocoa-700/70 font-medium uppercase text-[10px] tracking-wider block">
                  Customer Name
                </span>
                <span className="font-semibold text-cocoa-950 text-sm">
                  {enquiry.customer_name || "Guest Customer"}
                </span>
              </div>

              <div>
                <span className="text-cocoa-700/70 font-medium uppercase text-[10px] tracking-wider block">
                  Phone Number
                </span>
                <div className="flex items-center gap-2 font-mono text-sm text-cocoa-950">
                  <span>{enquiry.phone || "Not provided"}</span>
                  {enquiry.phone && (
                    <button
                      onClick={handleCopyPhone}
                      title="Copy phone"
                      className="p-1 hover:bg-parchment-medium rounded-md transition-colors text-cocoa-700"
                    >
                      {copiedPhone ? (
                        <Check className="w-3.5 h-3.5 text-sage-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <span className="text-cocoa-700/70 font-medium uppercase text-[10px] tracking-wider block">
                  Email Address
                </span>
                <span className="text-cocoa-900 font-mono">
                  {enquiry.email || "Not provided"}
                </span>
              </div>

              <div>
                <span className="text-cocoa-700/70 font-medium uppercase text-[10px] tracking-wider block">
                  Preferred Delivery / Needed Date
                </span>
                <span className="font-semibold text-cocoa-950">
                  {enquiry.preferred_date ? `📅 ${enquiry.preferred_date}` : "Flexible / Not specified"}
                </span>
              </div>
            </div>
          </div>

          {/* Enquiry Specifications & Customization Breakdown */}
          <div className="bg-cream-50 rounded-3xl border border-cocoa-900/10 p-6 space-y-4 shadow-xs">
            <h3 className="font-serif text-lg font-semibold text-cocoa-950 border-b border-cocoa-900/10 pb-3">
              Order & Flavour Specifications
            </h3>

            {enquiry.product_name && (
              <div className="p-3.5 rounded-2xl bg-cream-100/70 border border-cocoa-900/5 space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-cocoa-700">
                  Catalogue Product
                </span>
                <div className="font-semibold text-cocoa-950 text-sm">
                  {enquiry.product_name}
                </div>
              </div>
            )}

            {enquiry.offer_name && (
              <div className="p-3.5 rounded-2xl bg-blush-50 border border-blush-200 space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-blush-900">
                  Promotional Campaign
                </span>
                <div className="font-semibold text-blush-950 text-sm">
                  {enquiry.offer_name}
                </div>
              </div>
            )}

            {customData && Object.keys(customData).length > 0 && (
              <div className="space-y-3">
                <span className="text-[10px] uppercase tracking-wider font-bold text-cocoa-700 block">
                  Custom Brownie Atelier Choices
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  {Object.entries(customData).map(([key, value]) => (
                    <div
                      key={key}
                      className="p-2.5 rounded-xl bg-parchment-light border border-cocoa-900/5 space-y-0.5"
                    >
                      <span className="text-[10px] text-cocoa-700/80 uppercase font-semibold block truncate">
                        {key.replace(/_/g, " ")}
                      </span>
                      <span className="font-bold text-cocoa-950 block truncate">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Message */}
            <div className="space-y-1.5 pt-2">
              <span className="text-cocoa-700/70 font-medium uppercase text-[10px] tracking-wider block">
                Customer Note / Message
              </span>
              <div className="p-4 rounded-2xl bg-parchment-light/80 border border-cocoa-900/10 text-xs text-cocoa-900 whitespace-pre-wrap leading-relaxed">
                {enquiry.message || "No special message entered."}
              </div>
            </div>

            {/* Source & UTM Attribution */}
            <div className="pt-3 border-t border-cocoa-900/5 flex flex-wrap gap-4 text-[11px] text-cocoa-700/70">
              <div>
                <span>Source Page: </span>
                <strong className="text-cocoa-900">{enquiry.source_page || "website"}</strong>
              </div>
              {enquiry.utm_source && (
                <div>
                  <span>UTM Source: </span>
                  <strong className="text-cocoa-900">{enquiry.utm_source}</strong>
                </div>
              )}
              {enquiry.utm_campaign && (
                <div>
                  <span>Campaign: </span>
                  <strong className="text-cocoa-900">{enquiry.utm_campaign}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Pipeline Status & Private Admin Notes */}
        <div className="space-y-6">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Status Management Box */}
            <div className="bg-cream-50 rounded-3xl border border-cocoa-900/10 p-5 space-y-4 shadow-xs">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                Pipeline Status
              </h3>

              <div className="space-y-2">
                {STATUS_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                      status === opt.id
                        ? "bg-cream-100 border-cocoa-900/40 shadow-xs"
                        : "bg-parchment-light/50 border-cocoa-900/5 hover:bg-parchment-medium/30"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.id}
                      checked={status === opt.id}
                      onChange={() => setStatus(opt.id)}
                      className="mt-0.5 text-cocoa-900 focus:ring-cocoa-800"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-cocoa-950">
                        {opt.label}
                      </div>
                      <div className="text-[10px] text-cocoa-700/80 leading-snug">
                        {opt.desc}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Internal Admin Notes (Private) */}
            <div className="bg-cream-50 rounded-3xl border border-cocoa-900/10 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-serif font-semibold text-cocoa-950">
                  <Lock className="w-3.5 h-3.5 text-cocoa-800" />
                  <span>Internal Admin Notes</span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-rose-800 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                  Admin Only
                </span>
              </div>

              <p className="text-[10px] text-cocoa-700/80">
                These notes are saved internally and are never shared with customers or included in WhatsApp messages.
              </p>

              <textarea
                rows={4}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Customer confirmed delivery address for Saturday afternoon..."
                className="w-full bg-parchment-light border border-cocoa-900/15 rounded-2xl p-3 text-xs text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all leading-relaxed"
              />
            </div>

            {/* Error / Success Feedback */}
            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {savedSuccess && (
              <div className="p-3 rounded-2xl bg-sage-50 border border-sage-200 flex items-center gap-2 text-xs text-sage-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Enquiry updated successfully.</span>
              </div>
            )}

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-all shadow-soft disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
