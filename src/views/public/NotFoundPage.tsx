import React from "react";
import { Link } from "react-router-dom";
import { SeoHead } from "@/src/components/SeoHead";
import { ArrowRight, Home } from "lucide-react";

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#FBF9F5]">
      <SeoHead
        title="Page Not Found | Happiee-Cakez"
        description="The page you are looking for could not be found."
        path="/404"
        noindex
      />
      <div className="max-w-lg w-full text-center space-y-6 bg-[#FFFDF9] border border-[#E9DED4] rounded-3xl p-8 sm:p-12 shadow-soft">
        <p className="font-script text-3xl text-[#B95C44]">Oops!</p>
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cocoa-700">
            404 — Page Not Found
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-cocoa-950">
            Fresh Out of This Batch
          </h1>
          <p className="text-sm text-cocoa-800/80 leading-relaxed">
            The page or brownie you are looking for may have moved or is no longer available.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-cocoa-900 text-cream-50 text-xs font-semibold"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Go Home</span>
          </Link>
          <Link
            to="/brownies"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-cocoa-900/20 bg-white text-cocoa-950 text-xs font-semibold"
          >
            <span>Explore Brownies</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
