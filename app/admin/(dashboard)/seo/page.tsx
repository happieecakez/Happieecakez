import React from "react";
import { getSiteSettingsUncached } from "@/lib/data/settingsStore";
import SEOManagementClient from "@/components/admin/SEOManagementClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminSEOPage() {
  const settings = await getSiteSettingsUncached();

  return <SEOManagementClient initialSettings={settings} />;
}
