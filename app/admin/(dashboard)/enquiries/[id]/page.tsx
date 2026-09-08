import React from "react";
import Link from "next/link";
import { getAdminEnquiryById } from "@/lib/data/adminStore";
import EnquiryDetailClient from "@/components/admin/EnquiryDetailClient";
import { ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const enquiry = await getAdminEnquiryById(id);

  if (!enquiry) {
    return (
      <div className="bg-cream-50 rounded-2xl p-12 border border-cocoa-900/10 text-center space-y-4">
        <h2 className="font-serif text-xl font-semibold text-cocoa-950">
          Enquiry Not Found
        </h2>
        <p className="text-xs text-cocoa-700">
          The requested customer enquiry record could not be found.
        </p>
        <Link
          href="/admin/enquiries"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Enquiries</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <EnquiryDetailClient enquiry={enquiry} />
    </div>
  );
}
