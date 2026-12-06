import React from "react";
import { getAdminEnquiriesPaginated } from "@/lib/data/adminStore";
import EnquiryListClient from "@/components/admin/EnquiryListClient";

export const revalidate = 0;

export default async function AdminEnquiriesPage() {
  const result = await getAdminEnquiriesPaginated({ page: 1, limit: 15 });

  return (
    <div>
      <EnquiryListClient
        initialEnquiries={result.enquiries}
        initialPagination={result.pagination}
      />
    </div>
  );
}
