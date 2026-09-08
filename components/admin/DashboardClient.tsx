"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  DashboardAnalyticsData,
  DateRangePreset,
} from "@/types/analytics";
import {
  Package,
  Sparkles,
  MessageSquareText,
  Clock,
  TrendingUp,
  AlertCircle,
  Calendar,
  RefreshCw,
  SlidersHorizontal,
  Cake,
  CheckCircle2,
  PhoneCall,
  Activity,
  Send,
} from "lucide-react";
import { formatWhatsAppNumber } from "@/lib/whatsapp";

interface DashboardClientProps {
  initialData: DashboardAnalyticsData;
  brandName?: string;
}

export default function DashboardClient({
  initialData,
  brandName = "Happiee-Cakez",
}: DashboardClientProps) {
  const [data, setData] = useState<DashboardAnalyticsData>(initialData);
  const [preset, setPreset] = useState<DateRangePreset>("last_30_days");
  const [trendDays, setTrendDays] = useState<7 | 30 | 90>(30);
  const [loading, setLoading] = useState(false);
  const [hasNewEnquiriesNotice, setHasNewEnquiriesNotice] = useState(false);

  const fetchAnalytics = useCallback(async (selectedPreset: DateRangePreset, isAutoPoll: boolean = false) => {
    if (!isAutoPoll) setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?preset=${selectedPreset}`);
      if (res.ok) {
        const json = await res.json();
        if (isAutoPoll && json.pipeline.totalEnquiries > data.pipeline.totalEnquiries) {
          setHasNewEnquiriesNotice(true);
        }
        setData(json);
      }
    } catch {
      // Non-blocking
    } finally {
      if (!isAutoPoll) setLoading(false);
    }
  }, [data.pipeline.totalEnquiries]);

  // Handle manual preset change
  const handlePresetChange = (newPreset: DateRangePreset) => {
    setPreset(newPreset);
    fetchAnalytics(newPreset);
  };

  // Subtle 30-second background polling for new incoming customer enquiries
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAnalytics(preset, true);
    }, 30000);
    return () => clearInterval(interval);
  }, [preset, fetchAnalytics]);

  const {
    pipeline,
    trends,
    topProducts,
    customization,
    offers,
    urgentEnquiries,
    upcomingDates,
    recentActivity,
  } = data;

  // Filter trend points based on trendDays selector
  const displayedTrends = trends.slice(-trendDays);
  const maxTrendEnquiries = Math.max(...displayedTrends.map((t) => t.enquiries), 1);

  return (
    <div className="space-y-8">
      {/* Top Banner with Realtime Notice & Date Filter Bar */}
      <div className="bg-cream-100 rounded-3xl p-6 sm:p-8 border border-cocoa-900/10 relative overflow-hidden shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-50 border border-cocoa-900/10 text-[11px] font-bold uppercase tracking-wider text-cocoa-800">
              <Activity className="w-3.5 h-3.5 text-sage-700 animate-pulse" />
              <span>{brandName} Business Operations</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-cocoa-950">
              Bakery Activity & Pipeline
            </h2>
            <p className="text-xs sm:text-sm text-cocoa-800/80 leading-relaxed">
              Real-time pipeline monitoring, customer demand analysis, and WhatsApp conversion metrics.
            </p>
          </div>

          {/* Quick Date Range Filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-cream-50/80 p-2 sm:p-3 rounded-2xl border border-cocoa-900/10 backdrop-blur-xs">
            <div className="flex items-center gap-1.5 text-xs text-cocoa-700 font-medium px-1">
              <Calendar className="w-4 h-4 text-cocoa-800" />
              <span>Period:</span>
            </div>

            <div className="grid grid-cols-3 sm:flex flex-wrap gap-1">
              {(
                [
                  { id: "today", label: "Today" },
                  { id: "yesterday", label: "Yesterday" },
                  { id: "last_7_days", label: "7 Days" },
                  { id: "last_30_days", label: "30 Days" },
                  { id: "this_month", label: "This Month" },
                  { id: "all_time", label: "All Time" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  onClick={() => handlePresetChange(p.id)}
                  disabled={loading}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    preset === p.id
                      ? "bg-cocoa-900 text-cream-50 shadow-xs"
                      : "bg-parchment-light hover:bg-parchment-medium text-cocoa-800 border border-cocoa-900/5"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => fetchAnalytics(preset)}
              title="Refresh Analytics"
              disabled={loading}
              className="p-2 rounded-xl bg-parchment-light hover:bg-parchment-medium text-cocoa-800 transition-colors border border-cocoa-900/5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Subtle New Enquiry Notification Badge */}
        {hasNewEnquiriesNotice && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-between text-xs text-rose-900 animate-fadeIn">
            <div className="flex items-center gap-2 font-medium">
              <Sparkles className="w-4 h-4 text-rose-600" />
              <span>New customer enquiry received just now!</span>
            </div>
            <button
              onClick={() => {
                setHasNewEnquiriesNotice(false);
                fetchAnalytics(preset);
              }}
              className="px-3 py-1 bg-rose-600 text-cream-50 rounded-xl text-[11px] font-bold hover:bg-rose-700 transition-colors"
            >
              Update View
            </button>
          </div>
        )}
      </div>

      {/* Urgent Action / "Needs Attention" Panel */}
      {urgentEnquiries.length > 0 && (
        <div className="bg-rose-50/70 border border-rose-200/80 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-rose-200 text-rose-800 flex items-center justify-center">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-cocoa-950">
                  Needs Attention ({urgentEnquiries.length})
                </h3>
                <p className="text-[11px] text-cocoa-700">
                  Enquiries requiring immediate follow-up or confirmation for upcoming delivery dates.
                </p>
              </div>
            </div>
            <Link
              href="/admin/enquiries?status=new"
              className="text-xs font-semibold text-rose-800 hover:text-rose-950 underline underline-offset-4"
            >
              View all leads
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {urgentEnquiries.map((urgent) => (
              <div
                key={urgent.id}
                className="bg-cream-50 p-4 rounded-2xl border border-rose-200/60 flex flex-col justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-cocoa-950 truncate">
                      {urgent.customerName}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      {urgent.reason === "stale_new" ? ">24h Uncontacted" : "Approaching Date"}
                    </span>
                  </div>
                  <p className="text-xs text-cocoa-800/80 line-clamp-1">
                    {urgent.productName || urgent.enquiryType.toUpperCase()}
                  </p>
                  <p className="text-[11px] text-rose-700 font-medium">
                    {urgent.reasonText}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-cocoa-900/5 text-xs">
                  <Link
                    href={`/admin/enquiries/${urgent.id}`}
                    className="text-cocoa-800 hover:text-cocoa-950 font-semibold underline underline-offset-4"
                  >
                    Manage lead
                  </Link>

                  {urgent.phone && (
                    <a
                      href={`https://wa.me/${formatWhatsAppNumber(urgent.phone)}?text=${encodeURIComponent(
                        `Hello ${urgent.customerName}! Following up on your Happiee-Cakez brownie enquiry.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-sage-700 hover:bg-sage-800 text-cream-50 rounded-lg text-[11px] font-medium transition-colors"
                    >
                      <Send className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Level Pipeline Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Enquiries */}
        <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-cocoa-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Leads</span>
            <MessageSquareText className="w-4 h-4 text-cocoa-800" />
          </div>
          <div className="font-serif text-3xl font-semibold text-cocoa-950">
            {pipeline.totalEnquiries}
          </div>
          <div className="text-[10px] text-cocoa-700/80">
            {pipeline.thisWeekCount} in past 7 days
          </div>
        </div>

        {/* New Leads */}
        <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-rose-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">New</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="font-serif text-3xl font-semibold text-rose-900">
            {pipeline.newCount}
          </div>
          <div className="text-[10px] text-cocoa-700/80">
            Awaiting response
          </div>
        </div>

        {/* Contacted */}
        <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Contacted</span>
            <PhoneCall className="w-4 h-4" />
          </div>
          <div className="font-serif text-3xl font-semibold text-amber-900">
            {pipeline.contactedCount}
          </div>
          <div className="text-[10px] text-cocoa-700/80">
            In active dialogue
          </div>
        </div>

        {/* Interested */}
        <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-blue-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Interested</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="font-serif text-3xl font-semibold text-blue-900">
            {pipeline.interestedCount}
          </div>
          <div className="text-[10px] text-cocoa-700/80">
            Finalizing details
          </div>
        </div>

        {/* Confirmed */}
        <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-sage-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Confirmed</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="font-serif text-3xl font-semibold text-sage-900">
            {pipeline.confirmedCount}
          </div>
          <div className="text-[10px] text-sage-800 font-medium">
            {pipeline.confirmationRate}% confirm rate
          </div>
        </div>

        {/* Completed */}
        <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cocoa-900/10 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-cocoa-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completed</span>
            <Package className="w-4 h-4" />
          </div>
          <div className="font-serif text-3xl font-semibold text-cocoa-950">
            {pipeline.completedCount}
          </div>
          <div className="text-[10px] text-cocoa-700/80">
            Fulfilled & delivered
          </div>
        </div>
      </div>

      {/* Visual Pipeline Funnel Bar */}
      <div className="bg-cream-50 p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-semibold text-cocoa-950">
              Visual Enquiry Pipeline
            </h3>
            <p className="text-xs text-cocoa-700">
              Live funnel stages from initial WhatsApp enquiry to final delivery.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-cocoa-950">{pipeline.confirmationRate}%</span>
              <span className="text-cocoa-700">Confirmation Rate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-cocoa-950">{pipeline.completionRate}%</span>
              <span className="text-cocoa-700">Completion Rate</span>
            </div>
          </div>
        </div>

        {/* Pipeline Stage Blocks */}
        <div className="grid grid-cols-5 gap-2 pt-2">
          {[
            { label: "1. New", count: pipeline.newCount, color: "bg-rose-500", text: "text-rose-700" },
            { label: "2. Contacted", count: pipeline.contactedCount, color: "bg-amber-500", text: "text-amber-700" },
            { label: "3. Interested", count: pipeline.interestedCount, color: "bg-blue-500", text: "text-blue-700" },
            { label: "4. Confirmed", count: pipeline.confirmedCount, color: "bg-sage-600", text: "text-sage-800" },
            { label: "5. Completed", count: pipeline.completedCount, color: "bg-cocoa-900", text: "text-cocoa-900" },
          ].map((stage, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-cocoa-900 truncate">{stage.label}</span>
                <span className="font-bold text-cocoa-950">{stage.count}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-parchment-medium/50 overflow-hidden">
                <div
                  className={`h-full ${stage.color} transition-all duration-500`}
                  style={{
                    width: pipeline.totalEnquiries > 0 ? `${(stage.count / pipeline.totalEnquiries) * 100}%` : "0%",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Two-Column Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Trend Chart & Top Enquired Brownies */}
        <div className="lg:col-span-2 space-y-8">
          {/* Enquiry Trends Over Time */}
          <div className="bg-cream-50 p-6 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-parchment-medium flex items-center justify-center text-cocoa-900">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-cocoa-950">
                    Enquiry Activity Over Time
                  </h3>
                  <p className="text-xs text-cocoa-700">
                    Daily incoming customer enquiries based on authentic timestamps.
                  </p>
                </div>
              </div>

              {/* Trend Range Selector */}
              <div className="flex items-center gap-1 bg-parchment-medium/50 p-1 rounded-xl">
                {([7, 30, 90] as const).map((days) => (
                  <button
                    key={days}
                    onClick={() => setTrendDays(days)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      trendDays === days
                        ? "bg-cocoa-900 text-cream-50"
                        : "text-cocoa-800 hover:bg-parchment-medium"
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>

            {/* Render Trend Bar Chart */}
            {displayedTrends.every((t) => t.enquiries === 0) ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-cocoa-900/10 rounded-2xl bg-parchment-light/50">
                <MessageSquareText className="w-8 h-8 text-cocoa-700/40 mx-auto" />
                <p className="text-xs font-medium text-cocoa-800">
                  No enquiry data recorded in this period yet.
                </p>
                <p className="text-[11px] text-cocoa-700/70">
                  Daily incoming enquiries will generate charts automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-2 pt-4">
                <div className="h-44 flex items-end gap-1 sm:gap-2 px-2 pb-2 border-b border-cocoa-900/10 overflow-x-auto">
                  {displayedTrends.map((point, idx) => {
                    const heightPercent = Math.max((point.enquiries / maxTrendEnquiries) * 100, point.enquiries > 0 ? 8 : 2);
                    return (
                      <div
                        key={idx}
                        className="flex-1 min-w-[12px] flex flex-col items-center justify-end h-full group relative"
                      >
                        {/* Tooltip */}
                        <div className="absolute -top-10 hidden group-hover:flex flex-col items-center bg-cocoa-950 text-cream-50 text-[10px] px-2 py-1 rounded-lg shadow-lg z-20 whitespace-nowrap pointer-events-none">
                          <span>{point.label}</span>
                          <span className="font-bold">{point.enquiries} enquiries ({point.confirmed} confirmed)</span>
                        </div>

                        {/* Bar */}
                        <div
                          className={`w-full rounded-t-md transition-all duration-300 ${
                            point.enquiries > 0
                              ? "bg-cocoa-900 group-hover:bg-cocoa-700"
                              : "bg-cocoa-900/5"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Date labels axis */}
                <div className="flex justify-between text-[10px] text-cocoa-700/70 px-2">
                  <span>{displayedTrends[0]?.label}</span>
                  <span>{displayedTrends[Math.floor(displayedTrends.length / 2)]?.label}</span>
                  <span>{displayedTrends[displayedTrends.length - 1]?.label}</span>
                </div>
              </div>
            )}
          </div>

          {/* Top Enquired Brownies & Customization Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Enquired Products */}
            <div className="bg-cream-50 p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cake className="w-4 h-4 text-cocoa-800" />
                  <h3 className="font-serif text-base font-semibold text-cocoa-950">
                    Top Enquired Brownies
                  </h3>
                </div>
                <span className="text-[10px] text-cocoa-700 uppercase font-bold tracking-wider">
                  Demand Ranking
                </span>
              </div>

              {topProducts.length === 0 ? (
                <div className="py-8 text-center text-xs text-cocoa-700/70 border border-dashed border-cocoa-900/10 rounded-2xl">
                  No product enquiries yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {topProducts.slice(0, 5).map((prod, rank) => (
                    <div
                      key={prod.productId}
                      className="p-2.5 rounded-2xl bg-cream-100/70 border border-cocoa-900/5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span className="w-5 h-5 rounded-full bg-cocoa-900 text-cream-50 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {rank + 1}
                        </span>
                        <span className="font-medium text-cocoa-950 truncate">
                          {prod.productName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2 font-mono">
                        <span className="font-bold text-cocoa-950">{prod.enquiriesCount}</span>
                        <span className="text-[10px] text-cocoa-700/70">({prod.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Popular Customization Preferences */}
            <div className="bg-cream-50 p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-cocoa-800" />
                  <h3 className="font-serif text-base font-semibold text-cocoa-950">
                    Customization Demands
                  </h3>
                </div>
                <span className="text-[10px] text-cocoa-700 uppercase font-bold tracking-wider">
                  Atelier
                </span>
              </div>

              {customization.styles.length === 0 && customization.flavours.length === 0 ? (
                <div className="py-8 text-center text-xs text-cocoa-700/70 border border-dashed border-cocoa-900/10 rounded-2xl">
                  No custom brownie enquiries yet.
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  {/* Popular Styles */}
                  {customization.styles.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-cocoa-700 uppercase tracking-wider">
                        Popular Styles
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {customization.styles.slice(0, 4).map((s) => (
                          <span
                            key={s.name}
                            className="px-2.5 py-1 rounded-xl bg-parchment-medium text-cocoa-900 font-medium text-[11px]"
                          >
                            {s.name}: <strong>{s.count}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Popular Flavours */}
                  {customization.flavours.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-cocoa-700 uppercase tracking-wider">
                        Preferred Flavours
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {customization.flavours.slice(0, 4).map((f) => (
                          <span
                            key={f.name}
                            className="px-2.5 py-1 rounded-xl bg-blush-100/60 text-blush-900 font-medium text-[11px]"
                          >
                            {f.name}: <strong>{f.count}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Eggless Ratio */}
                  <div className="pt-2 border-t border-cocoa-900/5 flex items-center justify-between text-[11px]">
                    <span className="text-cocoa-700">Eggless Preference:</span>
                    <span className="font-semibold text-cocoa-950">
                      {customization.eggless.eggless} Eggless / {customization.eggless.regular} Regular
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Active Offers, Upcoming Dates & Recent Activity */}
        <div className="space-y-6">
          {/* Active Offers Engagement */}
          <div className="bg-cream-50 p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                Campaigns & Offers
              </h3>
              <Link
                href="/admin/offers"
                className="text-xs font-semibold text-cocoa-800 hover:text-cocoa-950 underline underline-offset-4"
              >
                Manage
              </Link>
            </div>

            {offers.length === 0 ? (
              <p className="text-xs text-cocoa-700/70">No active offers running.</p>
            ) : (
              <div className="space-y-2.5">
                {offers.map((offer) => (
                  <div
                    key={offer.offerId}
                    className="p-3 rounded-2xl bg-cream-100/70 border border-cocoa-900/5 space-y-1.5 text-xs"
                  >
                    <div className="font-semibold text-cocoa-950 truncate">
                      {offer.offerTitle}
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[10px] text-cocoa-700/80 font-mono">
                      <div>👁️ {offer.views} views</div>
                      <div>💬 {offer.whatsappClicks} clicks</div>
                      <div className="font-bold text-cocoa-950">📥 {offer.enquiries} leads</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Preferred Delivery Dates */}
          <div className="bg-cream-50 p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cocoa-800" />
                <h3 className="font-serif text-base font-semibold text-cocoa-950">
                  Upcoming Dates
                </h3>
              </div>
              <span className="text-[10px] text-cocoa-700 uppercase font-bold tracking-wider">
                Schedule
              </span>
            </div>

            {upcomingDates.length === 0 ? (
              <p className="text-xs text-cocoa-700/70">
                No scheduled delivery dates requested.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingDates.map((group, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-parchment-medium/40 border border-cocoa-900/5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-cocoa-950">
                      <span>📅 {group.label}</span>
                      <span className="px-2 py-0.5 rounded-full bg-cocoa-900 text-cream-50 text-[10px]">
                        {group.count} {group.count === 1 ? "order" : "orders"}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {group.enquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="flex items-center justify-between text-[11px] text-cocoa-800"
                        >
                          <span className="truncate">{enq.customerName} ({enq.productOrStyle})</span>
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-cream-50 border border-cocoa-900/10">
                            {enq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Admin & Operational Activity */}
          <div className="bg-cream-50 p-5 rounded-3xl border border-cocoa-900/10 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cocoa-800" />
              <h3 className="font-serif text-base font-semibold text-cocoa-950">
                Recent Operations
              </h3>
            </div>

            {recentActivity.length === 0 ? (
              <p className="text-xs text-cocoa-700/70">No recent activity recorded.</p>
            ) : (
              <div className="space-y-2">
                {recentActivity.slice(0, 5).map((act) => (
                  <div
                    key={act.id}
                    className="p-2 rounded-xl bg-cream-100/50 border border-cocoa-900/5 text-xs space-y-0.5"
                  >
                    <div className="flex items-center justify-between font-semibold text-[11px] text-cocoa-950">
                      <span className="truncate">{act.action}</span>
                      <span className="text-[9px] text-cocoa-700/70 font-mono">
                        {new Date(act.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {act.detailsText && (
                      <p className="text-[10px] text-cocoa-700 truncate">
                        {act.detailsText}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
