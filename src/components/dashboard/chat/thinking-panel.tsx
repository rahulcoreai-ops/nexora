"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { ThinkingTrace } from "@/components/dashboard/chat/chat-types";

interface ThinkingPanelProps {
  trace: ThinkingTrace;
  onRetry?: () => void;
}

export function ThinkingPanel({ trace, onRetry }: ThinkingPanelProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isTerminal = trace.state === "Completed" || trace.state === "Failed";
  const [userToggled, setUserToggled] = useState<boolean | null>(null);
  const expanded = userToggled !== null ? userToggled : !isTerminal;

  const isFailed = trace.state === "Failed";
  const isCompleted = trace.state === "Completed";
  const durationLabel = `${(trace.durationMs / 1000).toFixed(2)}s`;

  return (
    <div
      data-testid="thinking-panel"
      className={`mb-2 rounded-xl border px-3 py-1.5 text-[12px] transition-colors ${
        isCompleted
          ? "border-nx-border/55 bg-transparent"
          : "border-nx-border/80 bg-nx-surface/65"
      }`}
    >
      <button
        type="button"
        onClick={() => setUserToggled(!expanded)}
        aria-expanded={expanded}
        data-testid="thinking-panel-toggle"
        className="flex w-full cursor-pointer items-center justify-between gap-2 py-0.5 text-left focus-visible:outline-2 focus-visible:outline-nx-accent"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`size-1.5 shrink-0 rounded-full ${
              isFailed
                ? "bg-red-400"
                : isCompleted
                  ? "bg-nx-accent/80"
                  : prefersReducedMotion
                    ? "bg-nx-accent"
                    : "animate-pulse bg-nx-accent"
            }`}
          />
          <span className="truncate font-medium text-nx-text-secondary">
            {trace.state}
          </span>
          <span className="shrink-0 font-mono text-[10.5px] text-nx-text-muted">
            {durationLabel}
          </span>
        </div>

        <AnimatedIcon
          name="chevron-down"
          size={12.5}
          animated={false}
          className={`shrink-0 text-nx-text-muted transition-transform duration-150 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            className="overflow-hidden"
          >
            <ul className="mt-1.5 space-y-1 border-t border-nx-border/45 pt-2">
              {trace.steps.map((step) => (
                <li
                  key={step.id}
                  className="flex items-start justify-between gap-2 text-[11.5px]"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-nx-text-primary">
                      {step.label}
                    </span>
                    <span className="text-nx-text-muted"> — {step.detail}</span>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-[10px] uppercase ${
                      step.status === "failed"
                        ? "text-red-400"
                        : step.status === "completed"
                          ? "text-nx-accent"
                          : "text-nx-text-muted"
                    }`}
                  >
                    {step.status}
                  </span>
                </li>
              ))}
            </ul>

            {isFailed && trace.errorMessage ? (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-2.5 py-1.5 text-[11.5px] text-red-300">
                <span>{trace.errorMessage}</span>
                {onRetry ? (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="cursor-pointer rounded-md border border-red-300/40 px-2 py-0.5 text-[11px] font-medium hover:bg-red-500/20"
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
