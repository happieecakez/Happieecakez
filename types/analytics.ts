export type AnalyticsEventName =
  | "page_view"
  | "view_product"
  | "click_whatsapp"
  | "whatsapp_product_click"
  | "whatsapp_customization_click"
  | "whatsapp_offer_click"
  | "whatsapp_general_click"
  | "start_customization"
  | "complete_customization"
  | "customizer_open"
  | "customizer_flavour_selected"
  | "customizer_topping_selected"
  | "customizer_preview_requested"
  | "customizer_preview_success"
  | "customizer_preview_failed"
  | "customizer_whatsapp_clicked"
  | "offer_click"
  | "offer_whatsapp";

export interface AnalyticsEvent {
  id: string;
  event_name: AnalyticsEventName;
  product_id?: string | null;
  offer_id?: string | null;
  page: string;
  source?: string | null;
  metadata_safe?: Record<string, unknown>;
  created_at: string;
}

export type DateRangePreset =
  | "today"
  | "yesterday"
  | "last_7_days"
  | "last_30_days"
  | "this_month"
  | "all_time"
  | "custom";

export interface DateRangeFilter {
  preset: DateRangePreset;
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
}

export interface PipelineStats {
  totalEnquiries: number;
  newCount: number;
  contactedCount: number;
  interestedCount: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  confirmationRate: number; // (confirmed / total) * 100
  completionRate: number;    // (completed / total) * 100
  thisWeekCount: number;
  thisMonthCount: number;
}

export interface TrendDataPoint {
  date: string; // YYYY-MM-DD
  label: string; // "7 Sep"
  enquiries: number;
  confirmed: number;
}

export interface ProductEnquiryStat {
  productId: string;
  productName: string;
  enquiriesCount: number;
  percentage: number;
}

export interface CustomizationBreakdown {
  styles: { name: string; count: number }[];
  flavours: { name: string; count: number }[];
  weights: { name: string; count: number }[];
  eggless: { eggless: number; regular: number };
  occasions: { name: string; count: number }[];
}

export interface OfferPerformanceStat {
  offerId: string;
  offerTitle: string;
  views: number;
  whatsappClicks: number;
  enquiries: number;
}

export interface UrgentEnquiryAlert {
  id: string;
  customerName: string;
  phone?: string | null;
  enquiryType: string;
  productName?: string | null;
  reason: "stale_new" | "approaching_date";
  reasonText: string;
  createdAt: string;
  preferredDate?: string | null;
  status: string;
}

export interface UpcomingDateGroup {
  date: string; // YYYY-MM-DD
  label: string; // "Tomorrow (8 Sep)", "Saturday (12 Sep)"
  count: number;
  enquiries: {
    id: string;
    customerName: string;
    phone?: string | null;
    productOrStyle: string;
    status: string;
  }[];
}

export interface DashboardAnalyticsData {
  pipeline: PipelineStats;
  trends: TrendDataPoint[];
  topProducts: ProductEnquiryStat[];
  customization: CustomizationBreakdown;
  offers: OfferPerformanceStat[];
  urgentEnquiries: UrgentEnquiryAlert[];
  upcomingDates: UpcomingDateGroup[];
  recentActivity: {
    id: string;
    action: string;
    actor: string;
    detailsText: string;
    createdAt: string;
  }[];
}
