"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AuthPanel } from "@/components/auth/auth-panel";
import type { AuthMode } from "@/lib/auth/types";

interface AuthModalProps {
  isOpen: boolean;
  mode: AuthMode;
  initialEmail?: string;
  initialToken?: string;
  callbackUrl?: string;
  sessionKey: number;
  isSubmitting: boolean;
  onSubmittingChange: (submitting: boolean) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export function AuthModal({
  isOpen,
  mode,
  initialEmail = "",
  initialToken = "",
  callbackUrl = "",
  sessionKey,
  isSubmitting,
  onSubmittingChange,
  onClose,
}: AuthModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!isSubmitting) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (el) =>
          el.offsetParent !== null ||
          el.getAttribute("aria-hidden") !== "true",
      );

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !dialogRef.current.contains(active)) {
          event.preventDefault();
          last?.focus();
        }
      } else if (
        !active ||
        active === last ||
        !dialogRef.current.contains(active)
      ) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const preferred = container.querySelector<HTMLElement>(
        "input:not([type='hidden']):not([disabled])",
      );
      if (preferred) {
        preferred.focus({ preventScroll: true });
      } else {
        container.focus({ preventScroll: true });
      }
    }, 30);
    return () => window.clearTimeout(timer);
  }, [isOpen, sessionKey]);

  const backdropEnterTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.31, ease: [0.22, 1, 0.36, 1] as const };

  const backdropExitTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.21, ease: [0.4, 0, 1, 1] as const };

  const dialogEnterTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const };

  const dialogExitTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.21, ease: [0.4, 0, 1, 1] as const };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="nx-auth-modal-backdrop"
          data-testid="auth-modal-backdrop"
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, backdropFilter: "blur(0px)" }
          }
          animate={{
            opacity: 1,
            backdropFilter: "blur(14px)",
            transition: backdropEnterTransition,
          }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  opacity: 0,
                  backdropFilter: "blur(0px)",
                  transition: backdropExitTransition,
                }
          }
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSubmitting) {
              onClose();
            }
          }}
          className="nx-auth-modal-backdrop fixed inset-0 z-50 flex items-end justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:items-center sm:p-6"
        >
          <motion.div
            key={`nx-auth-modal-dialog-${sessionKey}`}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="nx-auth-panel-heading"
            tabIndex={-1}
            data-testid="auth-modal-dialog"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.965, y: 12 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: dialogEnterTransition,
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    scale: 0.975,
                    y: 6,
                    transition: dialogExitTransition,
                  }
            }
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-[500px] max-h-[88dvh] overflow-y-auto rounded-[24px] focus:outline-none"
          >
            <AuthPanel
              key={sessionKey}
              initialMode={mode}
              initialEmail={initialEmail}
              initialToken={initialToken}
              callbackUrl={callbackUrl}
              onClose={onClose}
              onSubmittingChange={onSubmittingChange}
              variant="modal"
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
