"use client";

import type { DiscoveryPhase } from "@/components/marketing/hero-simulation";

interface AdaptiveIntelligenceVisualProps {
  phase: DiscoveryPhase;
  paused?: boolean;
  reducedMotion?: boolean;
}

/**
 * Dynamic 3-layer Liquid Glass stack rendered inside AI Requirement Discovery.
 * Synchronizes directly with Hero simulation phase without creating separate timers.
 */
export function AdaptiveIntelligenceVisual({
  phase,
  paused = false,
  reducedMotion = false,
}: AdaptiveIntelligenceVisualProps) {
  const animateFloat = !reducedMotion;
  const playStateClass = paused || reducedMotion ? "nx-anim-paused" : "";

  const isUnderstanding = phase === "understanding";
  const isIdentifying = phase === "identifying";
  const isStructuring = phase === "structuring";
  const isPreparing = phase === "preparing";
  const isCompleted = phase === "completed";

  // Layer poses synchronized to the active discovery phase
  const backTransform = isStructuring
    ? "translate3d(-3px, -2px, -12px) rotate(-15deg) skewX(20deg)"
    : isPreparing || isCompleted
      ? "translate3d(0px, 0px, -6px) rotate(-13deg) skewX(20deg)"
      : "translate3d(0px, 0px, -8px) rotate(-14deg) skewX(21deg)";

  const midTransform = isIdentifying
    ? "translate3d(5px, -3px, 10px) rotate(-12deg) skewX(20deg)"
    : isStructuring
      ? "translate3d(8px, -4px, 16px) rotate(-11deg) skewX(18deg)"
      : isPreparing
        ? "translate3d(2px, -1px, 6px) rotate(-13deg) skewX(20deg)"
        : isCompleted
          ? "translate3d(0px, 0px, 4px) rotate(-13deg) skewX(20deg)"
          : "translate3d(0px, 0px, 2px) rotate(-14deg) skewX(21deg)";

  const frontTransform = isStructuring
    ? "translate3d(4px, 3px, 24px) rotate(-9deg) skewX(17deg)"
    : isIdentifying
      ? "translate3d(2px, 2px, 14px) rotate(-12deg) skewX(19deg)"
      : isPreparing || isCompleted
        ? "translate3d(0px, 0px, 12px) rotate(-13deg) skewX(20deg)"
        : "translate3d(0px, 0px, 8px) rotate(-14deg) skewX(21deg)";

  const backHighlight =
    isUnderstanding || isIdentifying || isStructuring || isPreparing || isCompleted;
  const midHighlight =
    isIdentifying || isStructuring || isPreparing || isCompleted;
  const frontHighlight = isStructuring || isPreparing || isCompleted;

  return (
    <div
      aria-hidden="true"
      data-testid="adaptive-intelligence-visual"
      data-visual-phase={phase}
      data-paused={paused ? "true" : "false"}
      className="hidden shrink-0 items-center justify-center pr-1.5 sm:flex"
    >
      <div
        className="relative h-24 w-28 [perspective:720px]"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Ambient completion aura */}
        <div
          className={`pointer-events-none absolute inset-1 rounded-full transition-opacity duration-500 ${
            isCompleted
              ? "bg-nx-accent/22 opacity-100"
              : backHighlight
                ? "bg-nx-accent/14 opacity-80"
                : "bg-nx-accent/8 opacity-40"
          }`}
          style={{ filter: "blur(14px)" }}
        />

        {/* Back Layer — anchor glass plane */}
        <div
          className={`absolute inset-x-2 top-0.5 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            animateFloat ? `nx-stack-float-back ${playStateClass}` : ""
          }`}
        >
          <div
            className={`relative h-10 overflow-hidden rounded-xl border transition-[border-color,opacity,box-shadow,transform] duration-500 motion-reduce:transition-none ${
              isUnderstanding
                ? "border-nx-accent/80 bg-nx-accent-subtle opacity-100 shadow-[0_6px_18px_-6px_var(--nx-accent-glow)]"
                : backHighlight
                  ? "border-nx-accent/55 bg-nx-accent-subtle opacity-95"
                  : "border-nx-accent/30 bg-nx-accent-subtle opacity-65"
            }`}
            style={{
              transform: backTransform,
              boxShadow: isUnderstanding
                ? "0 8px 20px -8px var(--nx-accent-glow), inset 0 1px 0 rgba(255,255,255,0.28)"
                : "inset 0 1px 0 rgba(255,255,255,0.18)",
            }}
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-nx-accent/20 transition-opacity duration-500 ${
                isUnderstanding || isCompleted ? "opacity-90" : "opacity-45"
              }`}
            />
          </div>
        </div>

        {/* Middle Layer — requirement & context refraction */}
        <div
          className={`absolute inset-x-2 top-4 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            animateFloat ? `nx-stack-float-mid ${playStateClass}` : ""
          }`}
        >
          <div
            className={`relative h-10 overflow-hidden rounded-xl border backdrop-blur-sm transition-[border-color,box-shadow,transform,background-color] duration-500 motion-reduce:transition-none ${
              midHighlight
                ? "border-nx-accent/65 bg-nx-surface-elevated/85"
                : "border-nx-border-strong bg-nx-surface-elevated/72"
            }`}
            style={{
              transform: midTransform,
              boxShadow: midHighlight
                ? "0 12px 24px -10px var(--nx-accent-glow), inset 0 1px 0 rgba(255,255,255,0.3)"
                : "0 8px 18px -12px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.16)",
            }}
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-tr from-nx-accent/18 via-transparent to-white/25 transition-opacity duration-500 ${
                isIdentifying || isStructuring ? "opacity-100" : "opacity-35"
              }`}
            />
          </div>
        </div>

        {/* Front Layer — specular glass prism with sweeping reflection */}
        <div
          className={`absolute inset-x-2 top-8 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            animateFloat ? `nx-stack-float-front ${playStateClass}` : ""
          }`}
        >
          <div
            className={`relative h-10 overflow-hidden rounded-xl border backdrop-blur-sm transition-[border-color,box-shadow,transform,background-color] duration-500 motion-reduce:transition-none ${
              isCompleted
                ? "border-nx-accent/75 bg-nx-surface/92"
                : frontHighlight
                  ? "border-nx-accent/55 bg-nx-surface/88"
                  : "border-nx-border bg-nx-surface/82"
            }`}
            style={{
              transform: frontTransform,
              boxShadow: isCompleted
                ? "0 14px 28px -10px var(--nx-accent-glow), inset 0 1px 0 rgba(255,255,255,0.4)"
                : "0 10px 22px -12px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.28)",
            }}
          >
            {/* Top specular rim */}
            <div className="pointer-events-none absolute inset-x-1 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />

            {/* Subtle transform/opacity-only light sweep during structuring / active processing */}
            <div
              className={`pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-nx-accent/35 to-transparent transition-opacity duration-300 ${
                isStructuring || isPreparing
                  ? `opacity-100 ${animateFloat ? `nx-stack-sweep ${playStateClass}` : ""}`
                  : isCompleted
                    ? "opacity-45 translate-x-[170%]"
                    : "opacity-0"
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
