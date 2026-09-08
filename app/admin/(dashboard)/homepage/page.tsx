import React from "react";
import { getHomepageData } from "@/lib/data/homepageStore";
import HomepageCMSClient from "@/components/admin/HomepageCMSClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminHomepageCMSPage() {
  const homepage = await getHomepageData();

  return <HomepageCMSClient initialData={homepage} />;
}
