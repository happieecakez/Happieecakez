import React from "react";
import { getDashboardAnalytics } from "@/lib/data/analyticsStore";
import { getSiteSettings } from "@/lib/data/settingsStore";
import DashboardClient from "@/components/admin/DashboardClient";

export const revalidate = 0; // Dynamic server rendering for fresh business analytics

export default async function AdminDashboardPage() {
  const [analyticsData, settings] = await Promise.all([
    getDashboardAnalytics({ preset: "last_30_days" }),
    getSiteSettings(),
  ]);

  return (
    <div>
      <DashboardClient
        initialData={analyticsData}
        brandName={settings.brandName || "Happiee-Cakez"}
      />
    </div>
  );
}
