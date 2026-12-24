"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface ChatbotLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function ChatbotLauncher({ isOpen, onToggle }: ChatbotLauncherProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 items-center gap-3 sm:bottom-6 sm:right-6 ${
        isOpen ? "hidden sm:flex" : "flex"
      }`}
    >
      <AnimatePresence initial={false}>
        {!isOpen && (
          <motion.button
            key="ask-nexora-pill"
            type="button"
            onClick={onToggle}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 8, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(199,243,107,0.3)] bg-[var(--nx-surface-elevated)]/90 px-4 py-2 text-xs font-medium tracking-tight text-[var(--nx-text-primary)] shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors hover:border-[rgba(199,243,107,0.55)] sm:inline-flex"
          >
            <span>Ask NEXORA</span>
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="nexora-chatbot-panel"
        aria-label={isOpen ? "Close NEXORA Assistant" : "Open NEXORA Assistant"}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        className="group relative flex size-14 cursor-pointer items-center justify-center rounded-full border border-[rgba(199,243,107,0.28)] bg-[rgba(199,243,107,0.08)] p-1.5 shadow-[0_0_28px_rgba(199,243,107,0.24)] backdrop-blur-md transition-shadow hover:shadow-[0_0_34px_rgba(199,243,107,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)] sm:size-[60px]"
      >
        <span className="flex size-full items-center justify-center rounded-full bg-[var(--nx-accent)] text-[var(--nx-bg)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] transition-transform">
          {isOpen ? (
            <AnimatedIcon name="x" size={20} />
          ) : (
            <AnimatedIcon name="message-circle-more" size={22} />
          )}
        </span>
      </motion.button>
    </div>
  );
}
