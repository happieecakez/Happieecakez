"use client";

import React, { useState, useRef, useEffect, useId, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  variant?: "pill" | "field" | "compact" | "inline";
  className?: string;
  menuClassName?: string;
  leadingIcon?: React.ReactNode;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
  maxHeight: number;
}

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  id,
  ariaLabel,
  disabled = false,
  variant = "field",
  className,
  menuClassName,
  leadingIcon,
}) => {
  const generatedId = useId();
  const triggerId = id || `select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const computePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const gap = 6;
    const estimatedMenuHeight = Math.min(280, options.length * 38 + 16);
    const spaceBelow = viewportH - rect.bottom - gap - 8;
    const spaceAbove = rect.top - gap - 8;
    const openUpward = spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(280, openUpward ? spaceAbove : spaceBelow));

    const minWidth = variant === "pill" || variant === "inline" ? Math.max(rect.width, 168) : rect.width;
    const clampedWidth = Math.min(minWidth, viewportW - 16);
    const left = Math.max(8, Math.min(rect.left, viewportW - clampedWidth - 8));
    const top = openUpward ? rect.top - gap : rect.bottom + gap;

    setMenuPos({
      top,
      left,
      width: clampedWidth,
      openUpward,
      maxHeight,
    });
  }, [options.length, variant]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    computePosition();
    setIsRendered(true);
    const selectedIdx = options.findIndex((o) => o.value === value && !o.disabled);
    const firstEnabled = options.findIndex((o) => !o.disabled);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : firstEnabled);
    requestAnimationFrame(() => {
      setIsOpen(true);
    });
  }, [disabled, computePosition, options, value]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsRendered(false);
    }, 170);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Outside click, escape, and viewport reposition listeners while open
  useEffect(() => {
    if (!isRendered) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu(false);
    };

    const handleViewportChange = () => {
      computePosition();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isRendered, closeMenu, computePosition]);

  // Focus menu when opened for keyboard navigation
  useEffect(() => {
    if (isOpen && menuRef.current) {
      menuRef.current.focus({ preventScroll: true });
    }
  }, [isOpen]);

  const moveHighlight = (direction: 1 | -1) => {
    if (options.length === 0) return;
    let idx = highlightedIndex;
    for (let i = 0; i < options.length; i++) {
      idx = (idx + direction + options.length) % options.length;
      if (!options[idx].disabled) {
        setHighlightedIndex(idx);
        break;
      }
    }
  };

  const selectOption = (opt: SelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    closeMenu(true);
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        closeMenu(true);
      }
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "Tab") {
      closeMenu(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveHighlight(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveHighlight(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = options.findIndex((o) => !o.disabled);
      if (first >= 0) setHighlightedIndex(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = options.length - 1; i >= 0; i--) {
        if (!options[i].disabled) {
          setHighlightedIndex(i);
          break;
        }
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (highlightedIndex >= 0 && options[highlightedIndex]) {
        selectOption(options[highlightedIndex]);
      }
    }
  };

  const triggerVariantClasses = {
    pill: "rounded-full bg-[#FFFDF9] border border-[#E9DDD3] px-4 py-2 text-xs font-medium text-[#2B1712] hover:bg-[#FFF9F3] hover:border-[#D8C7B9] shadow-[0_1px_2px_rgba(43,23,18,0.04)]",
    field: "w-full rounded-xl bg-[#FFFDF9] border border-[#E9DDD3] px-3.5 py-2.5 text-xs font-medium text-[#2B1712] hover:bg-[#FFF9F3] hover:border-[#D8C7B9] shadow-[0_1px_2px_rgba(43,23,18,0.04)]",
    compact: "rounded-xl bg-[#FFFDF9] border border-[#E9DDD3] px-3 py-1.5 text-xs font-medium text-[#2B1712] hover:bg-[#FFF9F3] hover:border-[#D8C7B9]",
    inline: "rounded-lg bg-transparent border border-transparent px-2 py-1 text-xs font-semibold text-[#2B1712] hover:bg-[#F6E5D8]/50",
  }[variant];

  const portalMenu =
    isRendered && typeof document !== "undefined" && menuPos
      ? createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={triggerId}
            tabIndex={-1}
            onKeyDown={handleMenuKeyDown}
            style={{
              position: "fixed",
              left: `${menuPos.left}px`,
              top: menuPos.openUpward ? undefined : `${menuPos.top}px`,
              bottom: menuPos.openUpward ? `${window.innerHeight - menuPos.top}px` : undefined,
              minWidth: `${menuPos.width}px`,
              maxWidth: "min(340px, calc(100vw - 16px))",
              maxHeight: `${menuPos.maxHeight}px`,
            }}
            className={cn(
              "z-[90] overflow-y-auto rounded-2xl bg-[#FFFDF9] border border-[#E9DDD3] p-1.5 shadow-[0_12px_32px_rgba(43,23,18,0.12)] focus:outline-none",
              "transition-all duration-[160ms] ease-out motion-reduce:transition-none",
              isOpen
                ? "opacity-100 translate-y-0"
                : menuPos.openUpward
                ? "opacity-0 translate-y-1 pointer-events-none"
                : "opacity-0 -translate-y-1 pointer-events-none",
              menuClassName
            )}
          >
            {options.length === 0 ? (
              <li className="px-3 py-2 text-xs text-[#2B1712]/50 italic">
                No options available
              </li>
            ) : (
              options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || undefined}
                    onMouseEnter={() => {
                      if (!opt.disabled) setHighlightedIndex(idx);
                    }}
                    onClick={() => selectOption(opt)}
                    className={cn(
                      "flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs font-sans transition-colors duration-150 select-none",
                      opt.disabled
                        ? "text-[#2B1712]/40 cursor-not-allowed"
                        : isSelected
                        ? "bg-[#4A2419] text-[#FFFDF9] font-medium cursor-pointer"
                        : isHighlighted
                        ? "bg-[#F6E5D8]/80 text-[#2B1712] cursor-pointer"
                        : "text-[#2B1712] hover:bg-[#F6E5D8]/70 cursor-pointer"
                    )}
                  >
                    <span className="leading-snug text-left">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </li>
                );
              })
            )}
          </ul>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "inline-flex items-center justify-between gap-2 font-sans cursor-pointer select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2419]/30 focus-visible:ring-offset-1 disabled:opacity-55 disabled:cursor-not-allowed",
          triggerVariantClasses,
          isOpen && "border-[#4A2419]/50 bg-[#FFF9F3]",
          className
        )}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          {leadingIcon && <span className="shrink-0 text-[#4A2419]/75">{leadingIcon}</span>}
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 shrink-0 text-[#4A2419]/70 transition-transform duration-150 motion-reduce:transition-none",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {portalMenu}
    </>
  );
};
