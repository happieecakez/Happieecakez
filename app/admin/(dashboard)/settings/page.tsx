import React from "react";
import { getSiteSettings } from "@/lib/data/settingsStore";
import SettingsClient from "@/components/admin/SettingsClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return <SettingsClient initialSettings={settings} />;
}
