"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import Link from "next/link";

function sanitizeAdminRedirect(raw: string | null): string {
  if (!raw) return "/admin";
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/admin") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.includes("://")
  ) {
    return "/admin";
  }
  const nextChar = trimmed.charAt(6);
  if (nextChar && nextChar !== "/" && nextChar !== "?" && nextChar !== "#") {
    return "/admin";
  }
  return trimmed;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = sanitizeAdminRedirect(
    searchParams.get("from") || searchParams.get("redirect")
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter your admin email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password: password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid credentials. Please try again.");
      } else {
        router.push(from);
        router.refresh();
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-cream-50 py-8 px-6 sm:px-10 rounded-3xl border border-cocoa-900/15 shadow-soft space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900"
          >
            Admin Email
          </label>
          <div className="relative">
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@happiee-cakez.com"
              autoComplete="email"
              className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3 pl-10 text-sm text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all"
            />
            <Mail className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Password Field with Show/Hide Toggle */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-wider text-cocoa-900"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
              autoFocus
              className="w-full bg-parchment-light border border-cocoa-900/20 rounded-xl px-4 py-3 pl-10 pr-10 text-sm text-cocoa-950 placeholder:text-cocoa-700/40 focus:outline-none focus:ring-2 focus:ring-cocoa-700 transition-all font-mono"
            />
            <Lock className="w-4 h-4 text-cocoa-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa-700 hover:text-cocoa-950 transition-colors p-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-blush-50 border border-blush-200 text-rose-800 text-xs animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cream-50 bg-cocoa-900 hover:bg-cocoa-800 active:bg-cocoa-950 transition-all shadow-soft cursor-pointer disabled:opacity-75 disabled:cursor-wait"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying Credentials...</span>
            </>
          ) : (
            <>
              <span>Sign In to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-4 border-t border-cocoa-900/10 text-center space-y-3">
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-cocoa-700/80">
          <ShieldCheck className="w-3.5 h-3.5 text-sage-700" />
          <span>Protected HttpOnly server-side session (7 days)</span>
        </div>

        <div>
          <Link
            href="/"
            className="text-xs text-cocoa-800 hover:text-cocoa-950 underline underline-offset-4"
          >
            &larr; Back to Public Shop
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-parchment-light flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <div className="flex justify-center">
          <BrandLogo variant="admin" asLink={true} />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-cocoa-700 bg-cream-100 px-3 py-1 rounded-full border border-cocoa-900/10 inline-block">
            Private Management Portal
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-cocoa-950">
          Happiee-Cakez Admin
        </h1>
        <p className="text-xs text-cocoa-800/80 max-w-xs mx-auto leading-relaxed">
          Authorized bakery administration, product management, and customer CRM.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <Suspense
          fallback={
            <div className="bg-cream-50 py-12 px-6 rounded-3xl border border-cocoa-900/15 shadow-soft flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-cocoa-800" />
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </div>
    </div>
  );
}
