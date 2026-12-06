import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert, Home, LogIn } from "lucide-react";

export const metadata: Metadata = {
  title: "403 — Access Reserved | Happiee-Cakez",
  description: "This area is reserved. You don't have permission to access this page.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForbiddenPage() {
  return (
    <div
      className="relative min-h-[75vh] flex items-center justify-center overflow-hidden py-14 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 18% 18%, rgba(246, 221, 200, 0.7) 0%, transparent 50%), radial-gradient(ellipse at 82% 82%, rgba(246, 221, 200, 0.65) 0%, transparent 50%), linear-gradient(180deg, #FFF8F1 0%, #FFFDF9 100%)",
      }}
    >
      <div className="relative z-10 max-w-xl w-full bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8] shadow-boutique p-8 sm:p-12 text-center space-y-6">
        <div className="flex flex-col items-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-[#FFF3E8] border border-[#F6DDC8] flex items-center justify-center text-[#4B2419] shadow-xs">
            <ShieldAlert className="w-7 h-7 text-[#4B2419]" />
          </div>

          <span className="font-serif text-5xl sm:text-6xl font-bold tracking-tight text-[#4B2419]/90 leading-none pt-1">
            403
          </span>

          <p className="font-script text-[26px] sm:text-[30px] text-[#B95C44] leading-none">
            Bakers only beyond here
          </p>
        </div>

        <div className="space-y-3">
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#321B15] font-semibold tracking-tight">
            This area is reserved.
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#321B15]/80 leading-relaxed max-w-md mx-auto">
            You don&apos;t have permission to access this page.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#4B2419] hover:bg-[#321B15] text-[#FFFDF9] font-sans text-sm font-semibold shadow-soft transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/admin/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFF3E8] hover:bg-[#F6DDC8]/60 border border-[#4B2419]/20 text-[#321B15] font-sans text-sm font-semibold transition-colors"
          >
            <LogIn className="w-4 h-4 text-[#4B2419]" />
            <span>Return to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
