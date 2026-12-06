"use client";

import React, { useState, useEffect, useRef } from "react";

const FIRST_LINE = "Brownies";
const SECOND_LINE = "Made with Love";

const FIRST_DURATION_MS = 1400;
const PAUSE_BETWEEN_MS = 180;
const SECOND_DURATION_MS = 2100;
const HEART_DURATION_MS = 600;

// Module-level guard prevents restarting animation across internal route navigation
let hasPlayedOnce = false;

export const HeroHandwritingPhrase: React.FC = () => {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const startedRef = useRef(false);

  const [firstProgress, setFirstProgress] = useState<number>(0);
  const [secondProgress, setSecondProgress] = useState<number>(0);
  const [heartProgress, setHeartProgress] = useState<number>(0);

  useEffect(() => {
    if (hasPlayedOnce) {
      setFirstProgress(100);
      setSecondProgress(100);
      setHeartProgress(1);
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      hasPlayedOnce = true;
      setFirstProgress(100);
      setSecondProgress(100);
      setHeartProgress(1);
      return;
    }

    let rafId: number | null = null;
    let startDelayTimer: ReturnType<typeof setTimeout> | null = null;
    let splashFallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const easeInOutQuad = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const startSequence = () => {
      if (startedRef.current || hasPlayedOnce) return;
      startedRef.current = true;

      const startTime = performance.now();
      const secondStart = FIRST_DURATION_MS + PAUSE_BETWEEN_MS;
      const heartStart = secondStart + SECOND_DURATION_MS;
      const totalDuration = heartStart + HEART_DURATION_MS;

      const tick = (now: number) => {
        const elapsed = now - startTime;

        if (elapsed < FIRST_DURATION_MS) {
          // Stage 1: Handwrite "Brownies"
          const rawT = Math.min(1, elapsed / FIRST_DURATION_MS);
          setFirstProgress(easeInOutQuad(rawT) * 100);
          setSecondProgress(0);
          setHeartProgress(0);
          rafId = requestAnimationFrame(tick);
        } else if (elapsed < secondStart) {
          // Brief natural pause after "Brownies" completes
          setFirstProgress(100);
          setSecondProgress(0);
          setHeartProgress(0);
          rafId = requestAnimationFrame(tick);
        } else if (elapsed < heartStart) {
          // Stage 2: Handwrite "Made with Love"
          setFirstProgress(100);
          const rawT = Math.min(1, (elapsed - secondStart) / SECOND_DURATION_MS);
          setSecondProgress(easeInOutQuad(rawT) * 100);
          setHeartProgress(0);
          rafId = requestAnimationFrame(tick);
        } else if (elapsed < totalDuration) {
          // Stage 3: Draw heart outline progressively
          setFirstProgress(100);
          setSecondProgress(100);
          const heartRaw = Math.min(1, (elapsed - heartStart) / HEART_DURATION_MS);
          const heartEased = 1 - Math.pow(1 - heartRaw, 2.2);
          setHeartProgress(heartEased);
          rafId = requestAnimationFrame(tick);
        } else {
          // Stage 4: Both phrases and heart remain permanently visible
          setFirstProgress(100);
          setSecondProgress(100);
          setHeartProgress(1);
          hasPlayedOnce = true;
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    const scheduleStart = () => {
      if (startedRef.current || hasPlayedOnce) return;
      // Wait for SplashScreen to dismiss if it is currently locking document scroll
      const splashActive = document.documentElement.style.overflow === "hidden";
      if (splashActive) {
        const onSplashDone = () => {
          if (splashFallbackTimer) clearTimeout(splashFallbackTimer);
          startDelayTimer = setTimeout(startSequence, 180);
        };
        window.addEventListener("happiee:splash-done", onSplashDone, { once: true });
        splashFallbackTimer = setTimeout(() => {
          window.removeEventListener("happiee:splash-done", onSplashDone);
          startSequence();
        }, 4600);
        return () => {
          window.removeEventListener("happiee:splash-done", onSplashDone);
        };
      } else {
        startDelayTimer = setTimeout(startSequence, 150);
      }
    };

    let cleanupSplashListener: (() => void) | undefined;
    const el = containerRef.current;

    if (!el || typeof IntersectionObserver === "undefined") {
      cleanupSplashListener = scheduleStart();
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            cleanupSplashListener = scheduleStart();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(el);

      return () => {
        observer.disconnect();
        if (cleanupSplashListener) cleanupSplashListener();
        if (startDelayTimer) clearTimeout(startDelayTimer);
        if (splashFallbackTimer) clearTimeout(splashFallbackTimer);
        if (rafId !== null) cancelAnimationFrame(rafId);
      };
    }

    return () => {
      if (cleanupSplashListener) cleanupSplashListener();
      if (startDelayTimer) clearTimeout(startDelayTimer);
      if (splashFallbackTimer) clearTimeout(splashFallbackTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const firstClipRight = Math.max(0, 100 - firstProgress);
  const secondClipRight = Math.max(0, 100 - secondProgress);
  const heartDashOffset = Math.max(0, 100 - heartProgress * 100);

  return (
    <span ref={containerRef} className="inline-flex flex-col items-start">
      {/* Line 1: "Brownies" handwritten first */}
      <span className="relative inline-block font-script text-[48px] sm:text-[58px] lg:text-[66px] text-[#B95C44] font-semibold tracking-normal leading-[1.04]">
        <span className="invisible" aria-hidden="true">
          {FIRST_LINE}
        </span>
        <span className="sr-only">{FIRST_LINE}</span>
        <span
          aria-hidden="true"
          data-testid="hero-handwriting-first"
          className="absolute left-0 top-0 whitespace-nowrap"
          style={{
            clipPath: `inset(-10% ${firstClipRight}% -12% 0%)`,
            WebkitClipPath: `inset(-10% ${firstClipRight}% -12% 0%)`,
          }}
        >
          {FIRST_LINE}
        </span>
      </span>

      {/* Line 2: "Made with Love" + heart handwritten sequentially after Line 1 */}
      <span className="font-script text-[34px] sm:text-[42px] lg:text-[46px] text-[#B95C44] font-semibold inline-flex items-center gap-2 whitespace-nowrap leading-tight">
        <span className="relative inline-block">
          <span className="invisible" aria-hidden="true">
            {SECOND_LINE}
          </span>
          <span className="sr-only">{SECOND_LINE}</span>
          <span
            aria-hidden="true"
            data-testid="hero-handwriting-second"
            className="absolute left-0 top-0 whitespace-nowrap"
            style={{
              clipPath: `inset(-8% ${secondClipRight}% -8% 0%)`,
              WebkitClipPath: `inset(-8% ${secondClipRight}% -8% 0%)`,
            }}
          >
            {SECOND_LINE}
          </span>
        </span>

        {/* Synchronized Heart Outline Stroke-Draw SVG */}
        <svg
          aria-hidden="true"
          data-testid="hero-handwriting-heart"
          viewBox="0 0 36 32"
          fill="none"
          className="inline-block w-7 h-7 sm:w-8 sm:h-8 text-[#B95C44] shrink-0"
          style={{
            visibility: heartProgress > 0 ? "visible" : "hidden",
          }}
        >
          <path
            d="M18 28.5C18 28.5 5 20.4 5 11.8C5 7.4 8.5 4.2 12.6 4.2C15.1 4.2 17.1 5.6 18 7.5C18.9 5.6 20.9 4.2 23.4 4.2C27.5 4.2 31 7.4 31 11.8C31 20.4 18 28.5 18 28.5Z"
            pathLength={100}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="100"
            strokeDashoffset={heartDashOffset}
          />
        </svg>
      </span>
    </span>
  );
};
