"use client";

import { useReducedMotion } from "motion/react";

interface StreamingCursorProps {
  active: boolean;
}

export function StreamingCursor({ active }: StreamingCursorProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  if (!active) return null;

  return (
    <span
      data-testid="streaming-cursor"
      aria-label="Generating response"
      className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-nx-text-muted"
    >
      <span
        aria-hidden="true"
        className={`inline-block h-3.5 w-1.5 rounded-xs bg-nx-accent/85 ${
          prefersReducedMotion ? "" : "animate-pulse"
        }`}
      />
      <span className="font-mono text-[10px]">Generating…</span>
    </span>
  );
}
