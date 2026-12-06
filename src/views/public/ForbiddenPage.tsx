import React from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "@/src/components/SeoHead";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

export const ForbiddenPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#FBF9F5]">
      <SeoHead
        title="Access Restricted | Happiee-Cakez"
        description="You do not have permission to access this area."
        path="/forbidden"
        noindex
      />
      <div className="max-w-md w-full text-center space-y-5 bg-[#FFFDF9] border border-[#E9DED4] rounded-3xl p-8 sm:p-10 shadow-soft">
        <div className="w-12 h-12 rounded-full bg-[#F8E9DD] text-[#4A2419] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B95C44]">
            403 — Access Restricted
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#2B1712]">
            Permission Required
          </h1>
          <p className="text-sm text-[#49352D]/85 leading-relaxed">
            This area is restricted to authorized Happiee-Cakez administrators.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#321B15] text-[#FFF8F1] text-xs font-semibold"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E9DED4] bg-[#FFFDF9] text-[#2B1712] text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Admin Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
