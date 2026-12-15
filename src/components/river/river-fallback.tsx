"use client";

import type { RiverMotionStateId } from "@/components/river/river-motion-state";

export interface RiverStaticFallbackProps {
  mode?: "reduced-static" | "animated";
  motionState?: RiverMotionStateId;
  engineLabel?: string;
}

/**
 * Zero-dependency static dotted-current SVG backdrop used during deferred R3F hydration,
 * reduced-motion mode, and environments where neither WebGL nor Canvas 2D is active.
 */
export function RiverStaticFallback({
  mode = "reduced-static",
  motionState = "REDUCED_MOTION",
  engineLabel = "static-svg",
}: RiverStaticFallbackProps) {
  return (
    <div
      data-testid="river-of-intelligence-canvas"
      data-river-engine={engineLabel}
      data-river-mode={mode}
      data-motion-state={motionState}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="h-full w-full opacity-40"
        fill="none"
      >
        <path
          d="M 280 0 C 440 240, 740 440, 720 900"
          stroke="var(--nx-accent)"
          strokeWidth="2.4"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
        <path
          d="M 315 0 C 475 260, 780 460, 738 900"
          stroke="var(--nx-accent)"
          strokeWidth="1.4"
          strokeDasharray="2 14"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}
