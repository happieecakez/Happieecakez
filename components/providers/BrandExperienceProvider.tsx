"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { SplashScreen } from "@/components/ui/SplashScreen";

interface BrandExperienceProviderProps {
  children: React.ReactNode;
}

export const BrandExperienceProvider: React.FC<BrandExperienceProviderProps> = ({
  children,
}) => {
  const pathname = usePathname();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return (
    <>
      {/* Session-based branded opening splash screen */}
      <SplashScreen />

      {/* Lightweight, high-performance page transition (180ms) */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.96 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.96 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="min-h-screen flex flex-col"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </>
  );
};
