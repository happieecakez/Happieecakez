import { Enquiry } from "@/types/enquiry";
import {
  DashboardAnalyticsData,
  DateRangeFilter,
  PipelineStats,
  TrendDataPoint,
  ProductEnquiryStat,
  CustomizationBreakdown,
  OfferPerformanceStat,
  UrgentEnquiryAlert,
  UpcomingDateGroup,
} from "@/types/analytics";
import * as adminStore from "./adminStore";
import { getAdminProducts, getAdminOffers } from "./adminStore";
import { getRecentAnalyticsEvents } from "@/lib/analytics/events";
import { getRecentAuditLogs } from "@/lib/security/auditLog";
import { getSiteSettings } from "./settingsStore";

export const MAX_ANALYTICS_RANGE_DAYS = 366;
export const MAX_ANALYTICS_ENQUIRIES = 5000;

/**
 * Calculates start and end timestamps in UTC based on timezone and preset
 */
export function resolveDateRange(
  filter: DateRangeFilter,
  timezone: string = "Asia/Kolkata"
): { start: Date; end: Date } {
  const now = new Date();
  const end = new Date(now.getTime());

  if (filter.preset === "custom" && filter.startDate && filter.endDate) {
    let start = new Date(`${filter.startDate}T00:00:00.000Z`);
    const customEnd = new Date(`${filter.endDate}T23:59:59.999Z`);
    const maxSpanMs = MAX_ANALYTICS_RANGE_DAYS * 24 * 60 * 60 * 1000;
    if (customEnd.getTime() - start.getTime() > maxSpanMs) {
      start = new Date(customEnd.getTime() - maxSpanMs);
    }
    return { start, end: customEnd };
  }

  const start = new Date(now.getTime());

  switch (filter.preset) {
    case "today": {
      // Start of today in local date
      const todayStr = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
      return {
        start: new Date(`${todayStr}T00:00:00.000Z`),
        end: now,
      };
    }
    case "yesterday": {
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const yestStr = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(yesterday);
      return {
        start: new Date(`${yestStr}T00:00:00.000Z`),
        end: new Date(`${yestStr}T23:59:59.999Z`),
      };
    }
    case "last_7_days": {
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      return { start, end };
    }
    case "last_30_days": {
      start.setDate(now.getDate() - 30);
      start.setHours(0, 0, 0, 0);
      return { start, end };
    }
    case "this_month": {
      const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now).split("-");
      const monthStart = `${parts[0]}-${parts[1]}-01T00:00:00.000Z`;
      return { start: new Date(monthStart), end };
    }
    case "all_time":
    default: {
      return { start: new Date(0), end };
    }
  }
}

/**
 * Filter enquiries by resolved date range
 */
export function filterEnquiriesByDate(
  enquiries: Enquiry[],
  start: Date,
  end: Date
): Enquiry[] {
  return enquiries.filter((e) => {
    const d = new Date(e.created_at);
    return d >= start && d <= end;
  });
}

/**
 * Calculates pipeline counts and conversion rates from real data
 */
export function calculatePipelineStats(
  allEnquiries: Enquiry[],
  filteredEnquiries: Enquiry[],
  timezone: string = "Asia/Kolkata"
): PipelineStats {
  const total = filteredEnquiries.length;
  let newCount = 0;
  let contactedCount = 0;
  let interestedCount = 0;
  let confirmedCount = 0;
  let completedCount = 0;
  let cancelledCount = 0;

  for (const e of filteredEnquiries) {
    switch (e.status) {
      case "new":
        newCount++;
        break;
      case "contacted":
        contactedCount++;
        break;
      case "interested":
        interestedCount++;
        break;
      case "confirmed":
        confirmedCount++;
        break;
      case "completed":
        completedCount++;
        break;
      case "cancelled":
        cancelledCount++;
        break;
    }
  }

  // Active conversion funnel: (confirmed / total) * 100
  const confirmationRate = total > 0 ? Math.round((confirmedCount / total) * 100) : 0;
  const completionRate = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  // This Week & This Month relative to current date
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekCount = allEnquiries.filter((e) => new Date(e.created_at) >= sevenDaysAgo).length;

  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now).split("-");
  const monthStart = new Date(`${parts[0]}-${parts[1]}-01T00:00:00.000Z`);
  const thisMonthCount = allEnquiries.filter((e) => new Date(e.created_at) >= monthStart).length;

  return {
    totalEnquiries: total,
    newCount,
    contactedCount,
    interestedCount,
    confirmedCount,
    completedCount,
    cancelledCount,
    confirmationRate,
    completionRate,
    thisWeekCount,
    thisMonthCount,
  };
}

/**
 * Calculates trend data over the specified period (7, 30, or 90 days)
 */
export function calculateEnquiryTrends(
  enquiries: Enquiry[],
  days: 7 | 30 | 90 = 7,
  timezone: string = "Asia/Kolkata"
): TrendDataPoint[] {
  const points: TrendDataPoint[] = [];
  const now = new Date();

  // Create date buckets for each day
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateKey = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(d);
    const dayLabel = new Intl.DateTimeFormat("en-IN", {
      timeZone: timezone,
      day: "numeric",
      month: "short",
    }).format(d);

    points.push({
      date: dateKey,
      label: dayLabel,
      enquiries: 0,
      confirmed: 0,
    });
  }

  // Populate buckets from actual enquiries
  for (const e of enquiries) {
    const eDateKey = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date(e.created_at));
    const bucket = points.find((p) => p.date === eDateKey);
    if (bucket) {
      bucket.enquiries++;
      if (e.status === "confirmed" || e.status === "completed") {
        bucket.confirmed++;
      }
    }
  }

  return points;
}

/**
 * Calculates Top Enquired Brownies ranking
 */
export function calculateProductStats(
  enquiries: Enquiry[],
  allProducts: { id: string; name: string }[]
): ProductEnquiryStat[] {
  const countMap = new Map<string, { name: string; count: number }>();

  // Map known products first
  for (const p of allProducts) {
    countMap.set(p.name, { name: p.name, count: 0 });
  }

  let totalCount = 0;
  for (const e of enquiries) {
    if (e.product_name) {
      const name = e.product_name.trim();
      const existing = countMap.get(name);
      if (existing) {
        existing.count++;
      } else {
        countMap.set(name, { name, count: 1 });
      }
      totalCount++;
    }
  }

  const result: ProductEnquiryStat[] = [];
  for (const [name, data] of countMap.entries()) {
    if (data.count > 0) {
      const matched = allProducts.find((p) => p.name === name);
      result.push({
        productId: matched?.id || name,
        productName: name,
        enquiriesCount: data.count,
        percentage: totalCount > 0 ? Math.round((data.count / totalCount) * 100) : 0,
      });
    }
  }

  // Sort descending by count
  return result.sort((a, b) => b.enquiriesCount - a.enquiriesCount);
}

/**
 * Customization preference breakdowns
 */
export function calculateCustomizationBreakdown(enquiries: Enquiry[]): CustomizationBreakdown {
  const stylesMap = new Map<string, number>();
  const flavoursMap = new Map<string, number>();
  const weightsMap = new Map<string, number>();
  const occasionsMap = new Map<string, number>();
  let egglessCount = 0;
  let regularCount = 0;

  for (const e of enquiries) {
    if (e.enquiry_type === "custom" && e.customization_data) {
      const data = e.customization_data as Record<string, unknown>;

      if (data.style && typeof data.style === "string") {
        stylesMap.set(data.style, (stylesMap.get(data.style) || 0) + 1);
      }
      if (data.flavour && typeof data.flavour === "string") {
        flavoursMap.set(data.flavour, (flavoursMap.get(data.flavour) || 0) + 1);
      }
      if (data.weight && typeof data.weight === "string") {
        weightsMap.set(data.weight, (weightsMap.get(data.weight) || 0) + 1);
      }
      if (data.occasion && typeof data.occasion === "string") {
        occasionsMap.set(data.occasion, (occasionsMap.get(data.occasion) || 0) + 1);
      }
      if (data.eggless === true || data.eggless === "true" || data.eggless === "Yes") {
        egglessCount++;
      } else if (data.eggless !== undefined) {
        regularCount++;
      }
    }
  }

  const toSortedArray = (map: Map<string, number>) =>
    Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

  return {
    styles: toSortedArray(stylesMap),
    flavours: toSortedArray(flavoursMap),
    weights: toSortedArray(weightsMap),
    occasions: toSortedArray(occasionsMap),
    eggless: { eggless: egglessCount, regular: regularCount },
  };
}

/**
 * Offer performance statistics
 */
export async function calculateOfferPerformance(
  enquiries: Enquiry[]
): Promise<OfferPerformanceStat[]> {
  const offers = await getAdminOffers();
  const events = await getRecentAnalyticsEvents(1000);

  return offers.map((offer) => {
    const offerEvents = events.filter((ev) => ev.offer_id === offer.id || ev.offer_id === offer.slug);
    const views = offerEvents.filter((ev) => ev.event_name === "offer_click" || ev.event_name === "page_view").length;
    const whatsappClicks = offerEvents.filter((ev) => ev.event_name === "offer_whatsapp" || ev.event_name === "whatsapp_offer_click").length;
    const directEnquiries = enquiries.filter((e) => e.offer_id === offer.id || e.offer_name === offer.title).length;

    return {
      offerId: offer.id,
      offerTitle: offer.title,
      views,
      whatsappClicks,
      enquiries: directEnquiries,
    };
  });
}

/**
 * Identifies urgent enquiries requiring admin attention
 */
export function getUrgentEnquiries(
  enquiries: Enquiry[]
): UrgentEnquiryAlert[] {
  const alerts: UrgentEnquiryAlert[] = [];
  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const inFortyEightHours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  for (const e of enquiries) {
    if (e.status === "completed" || e.status === "cancelled") continue;

    // 1. Stale new lead (>24 hours with no status change)
    if (e.status === "new" && new Date(e.created_at) < twentyFourHoursAgo) {
      alerts.push({
        id: e.id,
        customerName: e.customer_name || "Guest Customer",
        phone: e.phone,
        enquiryType: e.enquiry_type,
        productName: e.product_name,
        reason: "stale_new",
        reasonText: "New enquiry waiting >24 hrs for follow-up",
        createdAt: e.created_at,
        preferredDate: e.preferred_date,
        status: e.status,
      });
      continue;
    }

    // 2. Imminent preferred delivery date (<48 hours and not confirmed)
    if (e.preferred_date && e.status !== "confirmed") {
      const parsedDate = new Date(e.preferred_date);
      if (!isNaN(parsedDate.getTime()) && parsedDate <= inFortyEightHours && parsedDate >= now) {
        alerts.push({
          id: e.id,
          customerName: e.customer_name || "Guest Customer",
          phone: e.phone,
          enquiryType: e.enquiry_type,
          productName: e.product_name,
          reason: "approaching_date",
          reasonText: `Delivery needed soon (${e.preferred_date}) — awaiting confirmation`,
          createdAt: e.created_at,
          preferredDate: e.preferred_date,
          status: e.status,
        });
      }
    }
  }

  return alerts.slice(0, 6);
}

/**
 * Groups upcoming enquiries by preferred date
 */
export function getUpcomingPreferredDates(
  enquiries: Enquiry[]
): UpcomingDateGroup[] {
  const groupsMap = new Map<string, UpcomingDateGroup>();

  for (const e of enquiries) {
    if (e.preferred_date && e.status !== "cancelled" && e.status !== "completed") {
      const dateKey = e.preferred_date.trim();
      if (!groupsMap.has(dateKey)) {
        groupsMap.set(dateKey, {
          date: dateKey,
          label: dateKey,
          count: 0,
          enquiries: [],
        });
      }

      const group = groupsMap.get(dateKey)!;
      group.count++;
      group.enquiries.push({
        id: e.id,
        customerName: e.customer_name || "Guest Customer",
        phone: e.phone,
        productOrStyle: e.product_name || (e.customization_data as { style?: string })?.style || e.enquiry_type,
        status: e.status,
      });
    }
  }

  return Array.from(groupsMap.values()).slice(0, 5);
}

/**
 * Master function to fetch complete Dashboard Analytics Data
 */
export async function getDashboardAnalytics(
  filter: DateRangeFilter = { preset: "last_30_days" }
): Promise<DashboardAnalyticsData> {
  const settings = await getSiteSettings();
  const timezone = settings.timezone || "Asia/Kolkata";

  const fetchEnquiries =
    typeof adminStore.getAdminEnquiriesBounded === "function"
      ? () => adminStore.getAdminEnquiriesBounded(MAX_ANALYTICS_ENQUIRIES)
      : () => adminStore.getAdminEnquiries();

  const [allEnquiries, allProducts, recentLogs] = await Promise.all([
    fetchEnquiries(),
    getAdminProducts(),
    getRecentAuditLogs(10),
  ]);

  const { start, end } = resolveDateRange(filter, timezone);
  const filteredEnquiries = filterEnquiriesByDate(allEnquiries, start, end);

  const pipeline = calculatePipelineStats(allEnquiries, filteredEnquiries, timezone);
  const trends = calculateEnquiryTrends(allEnquiries, 30, timezone);
  const topProducts = calculateProductStats(filteredEnquiries, allProducts);
  const customization = calculateCustomizationBreakdown(filteredEnquiries);
  const offers = await calculateOfferPerformance(filteredEnquiries);
  const urgentEnquiries = getUrgentEnquiries(allEnquiries);
  const upcomingDates = getUpcomingPreferredDates(allEnquiries);

  const recentActivity = recentLogs.map((log) => ({
    id: log.id,
    action: log.action.replace(/_/g, " ").toUpperCase(),
    actor: log.admin_id,
    detailsText: log.entity_type ? `${log.entity_type} ${log.entity_id ? `(${log.entity_id.slice(-6)})` : ""}` : "",
    createdAt: log.created_at,
  }));

  return {
    pipeline,
    trends,
    topProducts,
    customization,
    offers,
    urgentEnquiries,
    upcomingDates,
    recentActivity,
  };
}
