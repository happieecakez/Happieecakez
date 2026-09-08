import React from "react";
import { getAdminEnquiries } from "@/lib/data/adminStore";
import EnquiryListClient from "@/components/admin/EnquiryListClient";

export const revalidate = 0;

export default async function AdminEnquiriesPage() {
  const enquiries = await getAdminEnquiries();

  return (
    <div>
      <EnquiryListClient initialEnquiries={enquiries} />
    </div>
  );
}
