import React from "react";
import { getAdminMedia } from "@/lib/data/mediaStore";
import MediaLibraryClient from "@/components/admin/MediaLibraryClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminMediaPage() {
  const mediaItems = await getAdminMedia();

  return <MediaLibraryClient initialItems={mediaItems} />;
}
