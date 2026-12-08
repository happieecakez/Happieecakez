"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const MIN_DISPLAY_MS = 950;
const MAX_WAIT_MS = 1600;
const FADE_OUT_MS = 300;
const SPLASH_SESSION_KEY = "hc_splash_seen";

export const SplashScreen: React.FC = () => {
  const pathname = usePathname();
  const isHomeRoute = pathname === "/";
  const [isVisible, setIsVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);

  const targetProgressRef = useRef(20);
  const currentProgressRef = useRef(0);
  const dismissedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissSplash = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {}
    setIsFadingOut(true);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("happiee:splash-done"));
    }
    fadeTimerRef.current = setTimeout(() => {
      setIsVisible(false);
    }, FADE_OUT_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, []);

  // Lock background scroll while splash overlay is visible so underlying page scrollbars don't show
  useIsomorphicLayoutEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.classList.remove("hc-splash-pending");
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  useIsomorphicLayoutEffect(() => {
    // Only show splash on homepage on initial session visit; never block subpages (/contact, /faq, /brownies, /admin)
    if (!isHomeRoute) {
      document.documentElement.classList.remove("hc-splash-pending");
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      setIsVisible(false);
      setIsFadingOut(false);
      setDisplayProgress(0);
      currentProgressRef.current = 0;
      targetProgressRef.current = 20;
      return;
    }

    if (dismissedRef.current) {
      document.documentElement.classList.remove("hc-splash-pending");
      return;
    }

    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY) === "1") {
        dismissedRef.current = true;
        document.documentElement.classList.remove("hc-splash-pending");
        return;
      }
    } catch {}

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      dismissedRef.current = true;
      document.documentElement.classList.remove("hc-splash-pending");
      window.dispatchEvent(new CustomEvent("happiee:splash-done"));
      return;
    }

    setIsVisible(true);

    targetProgressRef.current = 20;

    let cancelled = false;
    const startTime = performance.now();
    let minDurationDone = false;
    let fontsDone = false;
    let imagesDone = false;
    let windowDone = document.readyState === "complete";

    const recomputeTarget = () => {
      if (cancelled) return;
      let next = 20;
      if (fontsDone) next += 25;
      if (imagesDone) next += 30;
      if (windowDone) next += 25;
      targetProgressRef.current = Math.min(100, next);
    };

    const minTimer = setTimeout(() => {
      minDurationDone = true;
    }, MIN_DISPLAY_MS);

    // 1. Track real font readiness
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          fontsDone = true;
          recomputeTarget();
        })
        .catch(() => {
          fontsDone = true;
          recomputeTarget();
        });
    } else {
      fontsDone = true;
    }

    // 2. Preload critical splash & homepage hero assets
    const preloadUrls = [
      "/brand/happiee-cakez-logo.jpg",
      "/brand/splash-brownies.webp",
      "/images/backgrounds/hero-background.jpg",
    ];
    let loadedAssets = 0;
    const markAssetSettled = () => {
      loadedAssets += 1;
      if (loadedAssets >= preloadUrls.length) {
        imagesDone = true;
        recomputeTarget();
      }
    };
    preloadUrls.forEach((src) => {
      const img = new window.Image();
      img.onload = markAssetSettled;
      img.onerror = markAssetSettled;
      img.src = src;
    });

    // 3. Track window load readiness
    const handleWindowLoad = () => {
      windowDone = true;
      recomputeTarget();
    };
    if (!windowDone) {
      window.addEventListener("load", handleWindowLoad, { once: true });
    } else {
      recomputeTarget();
    }

    // 4. Safety cap so splash never blocks indefinitely even on slow networks
    const safetyTimer = setTimeout(() => {
      minDurationDone = true;
      fontsDone = true;
      imagesDone = true;
      windowDone = true;
      targetProgressRef.current = 100;
    }, MAX_WAIT_MS);

    // 5. Smooth progress animation paced to ~3s & real readiness
    let completeTimer: ReturnType<typeof setTimeout> | null = null;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const timeCap = Math.min(98, (elapsed / MIN_DISPLAY_MS) * 98);
      const readinessTarget = targetProgressRef.current;
      const effectiveTarget = minDurationDone
        ? readinessTarget
        : Math.min(readinessTarget, timeCap);

      const current = currentProgressRef.current;
      const diff = effectiveTarget - current;

      if (Math.abs(diff) > 0.2) {
        currentProgressRef.current = current + diff * 0.12;
      } else {
        currentProgressRef.current = effectiveTarget;
      }

      const rounded = Math.min(100, Math.round(currentProgressRef.current));
      setDisplayProgress(rounded);

      if (minDurationDone && rounded >= 100 && readinessTarget >= 100) {
        if (!completeTimer) {
          completeTimer = setTimeout(() => {
            dismissSplash();
          }, 120);
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        dismissSplash();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelled = true;
      clearTimeout(minTimer);
      clearTimeout(safetyTimer);
      if (completeTimer) clearTimeout(completeTimer);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener("load", handleWindowLoad);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isHomeRoute, dismissSplash]);

  if (!isVisible) return null;

  return (
    <div
      key="happiee-splash-screen"
      data-hc-splash="true"
      onClick={dismissSplash}
      role="status"
      aria-live="polite"
      aria-label="Loading Happiee-Cakez"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden select-none cursor-pointer px-4 py-6 sm:py-8 md:py-10 transition-opacity duration-[450ms] ease-in-out ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 45%, #FFFDF9 0%, #FFF8F2 42%, #FCE9DD 78%, #F6E7DA 100%)",
      }}
    >
          {/* Subtle Top Flowing Peach Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 160"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 left-0 right-0 w-full h-24 sm:h-32 md:h-36 z-0 opacity-60"
          >
            <path
              d="M0 0H1440V58C1310 92 1160 112 990 78C830 46 690 8 510 26C330 44 170 96 0 74V0Z"
              fill="#F6DCC8"
              fillOpacity="0.55"
            />
            <path
              d="M0 0H1440V34C1280 62 1110 74 940 44C770 14 590 -4 410 18C240 38 110 68 0 48V0Z"
              fill="#F2CEB4"
              fillOpacity="0.35"
            />
          </svg>

          {/* Subtle Bottom Flowing Peach Waves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 200"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-28 sm:h-36 md:h-44 z-0 opacity-75"
          >
            <path
              d="M0 86C190 36 370 128 600 144C840 160 1070 62 1280 54C1350 51 1405 64 1440 78V200H0V86Z"
              fill="#F6DCC8"
              fillOpacity="0.55"
            />
            <path
              d="M0 124C210 96 420 154 690 156C950 158 1180 76 1440 102V200H0V124Z"
              fill="#EED0B8"
              fillOpacity="0.45"
            />
          </svg>

          {/* Top-Left Subtle Cocoa Botanical Line Illustration */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 200"
            fill="none"
            className="pointer-events-none hidden sm:block absolute top-0 left-0 w-36 md:w-48 lg:w-56 h-auto text-[#8B452C]/45 z-10"
          >
            <path
              d="M-8 10C38 28 76 58 112 96"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Leaf 1 */}
            <path
              d="M24 24C28 4 54 -2 72 8C58 24 40 30 24 24Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M24 24C42 18 56 14 70 9" stroke="currentColor" strokeWidth="0.9" />
            {/* Leaf 2 */}
            <path
              d="M46 42C24 44 10 66 16 88C34 78 46 60 46 42Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M46 42C34 56 26 70 17 86" stroke="currentColor" strokeWidth="0.9" />
            {/* Leaf 3 */}
            <path
              d="M68 58C80 34 110 26 132 36C116 56 92 66 68 58Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M68 58C90 50 110 44 130 37" stroke="currentColor" strokeWidth="0.9" />
            {/* Leaf 4 */}
            <path
              d="M84 72C62 78 52 104 64 128C82 114 90 92 84 72Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M84 72C76 92 70 108 65 126" stroke="currentColor" strokeWidth="0.9" />
            {/* Leaf 5 (tip) */}
            <path
              d="M110 94C132 76 164 76 184 94C160 108 130 108 110 94Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M110 94C136 93 158 93 182 94" stroke="currentColor" strokeWidth="0.9" />
          </svg>

          {/* Bottom-Right Subtle Cocoa Botanical Line Illustration */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 200"
            fill="none"
            className="pointer-events-none hidden sm:block absolute bottom-0 right-0 w-36 md:w-48 lg:w-56 h-auto text-[#8B452C]/45 z-10 rotate-180"
          >
            <path
              d="M-8 10C38 28 76 58 112 96"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M24 24C28 4 54 -2 72 8C58 24 40 30 24 24Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M24 24C42 18 56 14 70 9" stroke="currentColor" strokeWidth="0.9" />
            <path
              d="M46 42C24 44 10 66 16 88C34 78 46 60 46 42Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M46 42C34 56 26 70 17 86" stroke="currentColor" strokeWidth="0.9" />
            <path
              d="M68 58C80 34 110 26 132 36C116 56 92 66 68 58Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M68 58C90 50 110 44 130 37" stroke="currentColor" strokeWidth="0.9" />
            <path
              d="M84 72C62 78 52 104 64 128C82 114 90 92 84 72Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M84 72C76 92 70 108 65 126" stroke="currentColor" strokeWidth="0.9" />
            <path
              d="M110 94C132 76 164 76 184 94C160 108 130 108 110 94Z"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M110 94C136 93 158 93 182 94" stroke="currentColor" strokeWidth="0.9" />
          </svg>

          {/* 1. TOP CENTER: Real Original Circular Happiee-Cakez Logo + Tagline */}
          <div className="relative z-20 flex flex-col items-center text-center pt-2 sm:pt-3 shrink-0">
            <div className="relative flex items-center justify-center">
              {/* Left subtle radial flourish lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 36 44"
                fill="none"
                className="hidden sm:block w-6 h-8 text-[#4B1F12]/70 mr-3.5"
              >
                <path d="M8 12L26 19M3 23L25 24M10 35L26 29" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>

              {/* Real Original Happiee-Cakez Circular Logo */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full overflow-hidden border border-[#4B1F12]/35 bg-[#FAF7F2] shadow-[0_8px_24px_rgba(75,31,18,0.10)]">
                <Image
                  src="/brand/happiee-cakez-logo.jpg"
                  alt="Happiee-Cakez"
                  width={128}
                  height={128}
                  priority
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Right subtle radial flourish lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 36 44"
                fill="none"
                className="hidden sm:block w-6 h-8 text-[#4B1F12]/70 ml-3.5"
              >
                <path d="M28 12L10 19M33 23L11 24M26 35L10 29" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>

            <p className="mt-4 sm:mt-5 font-sans text-[10px] sm:text-xs font-medium uppercase tracking-[0.28em] text-[#4B1F12]">
              YOUR DAILY DOSE OF HAPPINESS
            </p>

            {/* Two thin chocolate lines with a small outlined heart between them */}
            <div className="mt-2.5 flex items-center justify-center gap-3.5" aria-hidden="true">
              <span className="w-14 sm:w-20 h-[1px] bg-[#4B1F12]/45" />
              <svg viewBox="0 0 24 22" fill="none" className="w-4 h-4 text-[#4B1F12]/85">
                <path
                  d="M12 19.5C12 19.5 3.5 14 3.5 8.2C3.5 5.2 5.9 3 8.6 3C10.3 3 11.4 3.9 12 5.2C12.6 3.9 13.7 3 15.4 3C18.1 3 20.5 5.2 20.5 8.2C20.5 14 12 19.5 12 19.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="w-14 sm:w-20 h-[1px] bg-[#4B1F12]/45" />
            </div>
          </div>

          {/* 2. CENTER: Three Stacked Fudgy Brownies Composition */}
          <div className="relative z-20 flex items-center justify-center my-auto w-full max-w-[260px] sm:max-w-[330px] md:max-w-[380px]">
            <div className="relative w-full aspect-[1024/686] max-h-[34vh] sm:max-h-[38vh]">
              <Image
                src="/brand/splash-brownies.webp"
                alt="Handcrafted stacked chocolate brownies with ganache drizzle"
                fill
                priority
                sizes="(max-width: 640px) 260px, 380px"
                className="object-contain drop-shadow-[0_14px_22px_rgba(75,31,18,0.16)]"
              />
            </div>
          </div>

          {/* 3. BOTTOM CENTER: Cupcake Icon + "Preparing your sweet experience..." + Progress Bar */}
          <div className="relative z-20 w-full max-w-md mx-auto flex flex-col items-center space-y-2.5 pb-2 sm:pb-3 shrink-0">
            <div className="flex items-center justify-center gap-2 text-[#4B1F12]">
              {/* Small Cupcake Outline Icon */}
              <svg
                aria-hidden="true"
                viewBox="0 0 28 28"
                fill="none"
                className="w-5 h-5 sm:w-5 sm:h-5 text-[#4B1F12] shrink-0"
              >
                <path
                  d="M7 14.5H21L19.2 23.5C19 24.3 18.3 25 17.4 25H10.6C9.7 25 9 24.3 8.8 23.5L7 14.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M11 14.5L11.8 25M17 14.5L16.2 25" stroke="currentColor" strokeWidth="1.15" />
                <path
                  d="M6.5 14.5C4.8 14.5 4 13.1 4.5 11.6C5 10.2 6.5 9.6 7.5 9.8C7.8 7.4 9.8 5.5 12.4 5.5C13.6 5.5 14.4 4.2 14.2 3.2C15.8 3.6 17.5 5.4 17.6 7.4C19.8 7.5 21.8 9.2 22 11.3C23.1 11.6 23.6 13 22.8 14C22.4 14.4 21.7 14.5 21 14.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-serif italic text-sm sm:text-base font-normal tracking-wide text-[#4B1F12]">
                Preparing your sweet experience...
              </span>
            </div>

            <div className="w-full flex items-center gap-3">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={displayProgress}
                className="flex-1 h-2.5 sm:h-3 rounded-full bg-[#FFFDF9]/90 border border-[#E6C3A5]/65 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6B3120] to-[#4B1F12] transition-[width] duration-75 ease-out"
                  style={{ width: `${displayProgress}%` }}
                />
              </div>
              <span className="font-sans text-xs sm:text-sm font-semibold text-[#4B1F12] tabular-nums w-10 text-right">
                {displayProgress}%
              </span>
            </div>
          </div>
    </div>
  );
};
