"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface FadeUpProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

// Single shared IntersectionObserver across all FadeUp instances to avoid observer proliferation
let sharedObserver: IntersectionObserver | null = null;
const observerCallbacks = new WeakMap<Element, () => void>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observerCallbacks.get(entry.target);
            if (cb) {
              cb();
              observerCallbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );
  }
  return sharedObserver;
}

/**
 * Lightweight progressive-enhancement fade-up wrapper.
 * Uses a single shared IntersectionObserver, renders SSR/above-the-fold
 * content immediately visible, and respects prefers-reduced-motion.
 */
export const FadeUp: React.FC<FadeUpProps> = ({
  children,
  className,
  delayMs = 0,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<"idle" | "hidden" | "visible">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setState("idle");
      return;
    }

    const rect = el.getBoundingClientRect();
    // Never hide content that is already in or above the viewport on initial load
    if (rect.top < window.innerHeight * 0.96) {
      setState("idle");
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      setState("idle");
      return;
    }

    setState("hidden");
    observerCallbacks.set(el, () => setState("visible"));
    observer.observe(el);

    return () => {
      observerCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={state === "visible" && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={cn(
        state === "hidden" && "opacity-0 translate-y-2.5",
        state === "visible" && "animate-hc-fade-up",
        className
      )}
    >
      {children}
    </div>
  );
};
