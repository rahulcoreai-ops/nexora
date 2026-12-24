"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

interface MegaMenuContainerProps {
  activeMenu: "product" | "academy" | null;
  menuId: string;
  label: string;
  pointerLeftPx?: number | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  children: ReactNode;
}

const MENU_EASE = [0.22, 1, 0.36, 1] as const;

export function MegaMenuContainer({
  activeMenu,
  menuId,
  label,
  pointerLeftPx,
  onMouseEnter,
  onMouseLeave,
  children,
}: MegaMenuContainerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <AnimatePresence>
      {activeMenu ? (
        <div
          className="pointer-events-none fixed inset-x-0 top-[76px] z-40 hidden justify-center px-4 pt-[12px] sm:px-6 lg:flex lg:px-8"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          {/* Invisible pointer-safe hover bridge spanning the 12px gap below the navbar */}
          <div
            aria-hidden="true"
            data-testid="mega-menu-hover-bridge"
            className="pointer-events-auto absolute inset-x-0 top-0 mx-auto h-[16px] w-full max-w-[1160px]"
          />

          <motion.div
            key="mega-menu-shell"
            id={menuId}
            role="region"
            aria-label={label}
            data-testid={`mega-menu-${activeMenu}`}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: -8, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -6,
                    scale: 0.988,
                    transition: { duration: 0.17, ease: MENU_EASE },
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.25, ease: MENU_EASE }
            }
            className="nx-mega-menu-glass pointer-events-auto relative w-full max-w-[1160px] rounded-[24px] p-6 xl:p-7"
          >
            {/* Top Caret Indicator */}
            {typeof pointerLeftPx === "number" ? (
              <span
                aria-hidden="true"
                style={{ left: `${pointerLeftPx}px` }}
                className="pointer-events-none absolute -top-[7px] size-3.5 -translate-x-1/2 rotate-45 border-l border-t border-nx-accent/55 bg-nx-accent transition-[left] duration-200 ease-out"
              />
            ) : null}

            <motion.div
              key={activeMenu}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: MENU_EASE }
              }
            >
              {children}
            </motion.div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
