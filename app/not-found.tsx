import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Home, Cookie } from "lucide-react";

export const metadata: Metadata = {
  title: "404 — Page Not Found | Happiee-Cakez",
  description:
    "Oops! Looks like this brownie disappeared. Return to Happiee-Cakez.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div
      className="relative min-h-[75vh] flex items-center justify-center overflow-hidden py-14 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundColor: "#FFF8F1",
        backgroundImage:
          "radial-gradient(ellipse at 15% 20%, rgba(246, 221, 200, 0.7) 0%, transparent 50%), radial-gradient(ellipse at 85% 80%, rgba(246, 221, 200, 0.65) 0%, transparent 50%), linear-gradient(180deg, #FFF8F1 0%, #FFFDF9 100%)",
      }}
    >
      {/* Soft Peach Decorative Corner Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 140"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 w-60 sm:w-80 h-auto opacity-75"
      >
        <path
          d="M0 70C90 56 180 108 280 96C340 88 375 106 400 140H0V70Z"
          fill="#F6DDC8"
          fillOpacity="0.55"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 360 140"
        fill="none"
        className="pointer-events-none hidden sm:block absolute top-0 right-0 w-64 h-auto opacity-70"
      >
        <path
          d="M60 0C130 52 210 82 300 68C335 62 350 72 360 88V0H60Z"
          fill="#F6DDC8"
          fillOpacity="0.5"
        />
      </svg>

      <div className="relative z-10 max-w-xl w-full bg-[#FFFDF9] rounded-3xl border border-[#F6DDC8] shadow-boutique p-8 sm:p-12 text-center space-y-6 animate-in fade-in duration-300">
        {/* Minimal Brownie-Themed Illustration + 404 */}
        <div className="flex flex-col items-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-[#FFF3E8] border border-[#F6DDC8] flex items-center justify-center text-[#4B2419] shadow-xs">
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              fill="none"
              className="w-9 h-9"
            >
              {/* Layered brownie slice outline with drizzle */}
              <path
                d="M7 18L20 11L33 18V27L20 34L7 27V18Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M7 18L20 25L33 18"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M20 25V34"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M12 16C14 19 16 15 19 18C22 21 24 16 27 19"
                stroke="#B95C44"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="31" cy="11" r="1.4" fill="currentColor" fillOpacity="0.4" />
              <circle cx="9" cy="12" r="1.1" fill="currentColor" fillOpacity="0.35" />
            </svg>
          </div>

          <span className="font-serif text-6xl sm:text-7xl font-bold tracking-tight text-[#4B2419]/90 leading-none pt-1">
            404
          </span>

          <p className="font-script text-[26px] sm:text-[30px] text-[#B95C44] leading-none">
            Oh crumbs...
          </p>
        </div>

        <div className="space-y-3">
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#321B15] font-semibold tracking-tight leading-snug">
            Oops! Looks like this brownie disappeared.
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#321B15]/80 leading-relaxed max-w-md mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved.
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
            href="/brownies"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFF3E8] hover:bg-[#F6DDC8]/60 border border-[#4B2419]/20 text-[#321B15] font-sans text-sm font-semibold transition-colors"
          >
            <Cookie className="w-4 h-4 text-[#4B2419]" />
            <span>Explore Brownies</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
