"use client";

import React from "react";

interface PageTransitionProps {
  children: React.ReactNode;
}

/**
 * Lightweight, zero-overhead page wrapper.
 * Never unmounts persistent layout shells or page content on route changes,
 * and avoids pulling Framer Motion into the root layout bundle.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  return <div className="w-full flex-1 flex flex-col">{children}</div>;
};

export const BrandExperienceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <>{children}</>;
};
