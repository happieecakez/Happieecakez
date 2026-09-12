"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";

const BAKERY_QUOTES = [
  "Made to make you smile.",
  "Good days start with brownies.",
  "Small bites. Big happiness.",
  "Freshly baked happiness.",
  "Life is better with chocolate.",
  "Your little moment of happiness.",
  "Made with love. Baked with joy.",
];

export const SplashScreen: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [quote, setQuote] = useState("");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // 1. Session Gate: Only show once per browser session
    try {
      const shown = sessionStorage.getItem("happiee_splash_shown");
      if (shown) {
        return; // Already seen in this session
      }
    } catch {
      // Safe fallback on restricted storage
    }

    // Mark shown immediately to guarantee zero repetition across navigation
    try {
      sessionStorage.setItem("happiee_splash_shown", "true");
    } catch {}

    // Check for reduced motion preference
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setPrefersReducedMotion(true);
      return; // Skip splash for reduced motion
    }

    // Pick 1 quote for this splash session
    const randomQuote =
      BAKERY_QUOTES[Math.floor(Math.random() * BAKERY_QUOTES.length)];
    setQuote(randomQuote);
    setIsVisible(true);

    // Fast, non-blocking boutique presentation (~320ms)
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 320);

    // Immediate dismissal on any interaction
    const handleQuickDismiss = () => {
      setIsVisible(false);
    };

    window.addEventListener("scroll", handleQuickDismiss, { passive: true, once: true });
    window.addEventListener("keydown", handleQuickDismiss, { once: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleQuickDismiss);
      window.removeEventListener("keydown", handleQuickDismiss);
    };
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeOut" } }}
          onClick={handleDismiss}
          role="status"
          aria-live="polite"
          aria-label="Happiee-Cakez Opening Presentation"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FDFBF7] text-cocoa-950 select-none cursor-pointer overflow-hidden p-6"
        >
          {/* Subtle Ambient Background Grain/Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(#d39a66_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center max-w-sm mx-auto space-y-4">
            {/* Logo Container with gentle scale & fade */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden shadow-elevated border-2 border-cocoa-900/10 bg-[#FAF7F2] p-1.5"
            >
              <Image
                src="/brand/happiee-cakez-logo.jpg"
                alt="Happiee-Cakez"
                fill
                priority
                className="object-cover rounded-full"
              />
            </motion.div>

            {/* Tagline */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.35, ease: "easeOut" }}
              className="space-y-1"
            >
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cocoa-950">
                Happiee-Cakez
              </h1>
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-cocoa-800">
                Your Daily Dose of Happiness
              </p>
            </motion.div>

            {/* Bakery Quote */}
            {quote && (
              <motion.p
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.35 }}
                className="font-serif italic text-sm text-cocoa-700/90 pt-1"
              >
                &ldquo;{quote}&rdquo;
              </motion.p>
            )}

            {/* Decorative Confectionery Flourish */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.3 }}
              className="flex items-center justify-center gap-2 pt-2 text-blush-400"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cocoa-900/20" />
              <Heart className="w-3.5 h-3.5 fill-rose-300 text-rose-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-cocoa-900/20" />
              <Sparkles className="w-3.5 h-3.5 text-amber-500/70" />
              <span className="w-1.5 h-1.5 rounded-full bg-cocoa-900/20" />
            </motion.div>

            {/* Subtle Skip Hint */}
            <span className="text-[10px] text-cocoa-700/50 pt-2 tracking-wider">
              Tap anywhere to enter
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
