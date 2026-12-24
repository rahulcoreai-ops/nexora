"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { NexoraPreloaderPhase } from "@/components/river/preloader-controller";

export type { NexoraPreloaderPhase };

export interface NexoraPreloaderProps {
  phase: NexoraPreloaderPhase;
  progressPct: number;
  fadingOut: boolean;
  prefersReducedMotion?: boolean;
}

const emptySubscribe = () => () => { };

interface StageDefinition {
  id: string;
  label: string;
}

const PRELOADER_STAGES: readonly StageDefinition[] = [
  { id: "core", label: "Core Systems" },
  { id: "ai-engine", label: "AI Engine" },
  { id: "workspace", label: "Workspace" },
  { id: "finalizing", label: "Finalizing" },
] as const;

function getPreloaderHeadline(phase: NexoraPreloaderPhase): string {
  switch (phase) {
    case "READY_TO_REVEAL":
    case "PAGE_REVEALED":
      return "Workspace ready";
    case "FALLBACK_RECOVERY":
    case "REDUCED_MOTION_READY":
      return "Preparing your workspace";
    default:
      return "Preparing your workspace";
  }
}

function getPreloaderSubtitle(phase: NexoraPreloaderPhase): string {
  switch (phase) {
    case "PAGE_RENDERING":
    case "PRELOADER_VISIBLE":
      return "Bootstrapping core systems";
    case "CRITICAL_ASSETS_LOADING":
      return "Loading typography and shaders";
    case "RIVER_INITIALIZING":
    case "RIVER_FIRST_FRAME":
      return "Initializing the intelligence stream";
    case "RIVER_ACTIVE":
    case "READY_TO_REVEAL":
    case "PAGE_REVEALED":
      return "Finalizing your adaptive workspace";
    case "FALLBACK_RECOVERY":
    case "REDUCED_MOTION_READY":
      return "Activating workspace interface";
    default:
      return "Initializing the intelligence stream";
  }
}

function getActiveStageIndex(
  phase: NexoraPreloaderPhase,
  clampedPct: number,
): number {
  if (
    phase === "READY_TO_REVEAL" ||
    phase === "PAGE_REVEALED" ||
    clampedPct >= 100
  ) {
    return 4;
  }
  if (phase === "RIVER_ACTIVE" || clampedPct >= 88) {
    return 3;
  }
  if (phase === "RIVER_FIRST_FRAME" || clampedPct >= 62) {
    return 2;
  }
  if (
    phase === "CRITICAL_ASSETS_LOADING" ||
    phase === "RIVER_INITIALIZING" ||
    clampedPct >= 34
  ) {
    return 1;
  }
  return 0;
}

interface SvgParticle {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  front: boolean;
}

function buildDeterministicSphereParticles(): SvgParticle[] {
  const particles: SvgParticle[] = [];
  const total = 340;
  const cxCenter = 400;
  const cyCenter = 290;
  const radius = 224;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const rotY = 0.42;
  const tiltX = 0.4;
  const rollZ = 0.15;
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  const cosT = Math.cos(tiltX);
  const sinT = Math.sin(tiltX);
  const cosZ = Math.cos(rollZ);
  const sinZ = Math.sin(rollZ);

  for (let i = 0; i < total; i += 1) {
    const py = 1 - (i / Math.max(total - 1, 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - py * py));
    const theta = golden * i;
    const px = Math.cos(theta) * rad;
    const pz = Math.sin(theta) * rad;

    const rx = px * cosR + pz * sinR;
    const rz0 = -px * sinR + pz * cosR;
    const ry0 = py * cosT - rz0 * sinT;
    const rz = py * sinT + rz0 * cosT;
    const fx = rx * cosZ - ry0 * sinZ;
    const fy = rx * sinZ + ry0 * cosZ;

    const perspective = 6.0 / Math.max(2.5, 6.0 - rz);
    const sx = cxCenter + fx * radius * perspective;
    const sy = cyCenter - fy * radius * perspective;
    const front = rz >= -0.08;
    const depthNorm = Math.max(0, Math.min(1, (rz + 1) * 0.5));
    const size = (front ? 1.05 + depthNorm * 1.15 : 0.72 + depthNorm * 0.55) * (i % 9 === 0 ? 1.35 : 1.0);
    const opacity = front ? 0.32 + depthNorm * 0.58 : 0.08 + depthNorm * 0.18;

    particles.push({
      cx: Number(sx.toFixed(1)),
      cy: Number(sy.toFixed(1)),
      r: Number(size.toFixed(2)),
      opacity: Number(opacity.toFixed(2)),
      front,
    });
  }

  // Add subtle bottom-wave scatter dots
  for (let i = 0; i < 48; i += 1) {
    const x = 40 + i * 15.5;
    const waveY =
      505 + Math.sin(i * 0.34) * 26 + (((i * 29) % 13) - 6) * 2.1;
    const opacity = Number((0.14 + ((i * 17) % 10) * 0.05).toFixed(2));
    particles.push({
      cx: Number(x.toFixed(1)),
      cy: Number(waveY.toFixed(1)),
      r: Number((0.9 + (i % 3) * 0.35).toFixed(2)),
      opacity,
      front: true,
    });
  }

  return particles;
}

const SPHERE_PARTICLES = buildDeterministicSphereParticles();

/**
 * Full-viewport NEXORA preloader overlay.
 * Uses pure SVG/CSS luminous particle-sphere graphics (no second <canvas>,
 * no full-screen backdrop-filter) and respects <noscript> & prefers-reduced-motion.
 */
export function NexoraPreloader({
  phase,
  progressPct,
  fadingOut,
  prefersReducedMotion = false,
}: NexoraPreloaderProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const clampedPct = Math.max(0, Math.min(100, Math.round(progressPct)));
  const headline = getPreloaderHeadline(phase);
  const subtitle = getPreloaderSubtitle(phase);
  const activeStageIndex = getActiveStageIndex(phase, clampedPct);

  const overlay = (
    <>
      <noscript>
        <style>{`[data-nexora-preloader]{display:none!important;}`}</style>
      </noscript>
      <div
        data-nexora-preloader={fadingOut ? "fading" : "visible"}
        data-preloader-phase={phase}
        role="status"
        aria-live="polite"
        aria-label={`${headline} — ${clampedPct}%`}
        className={`fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-nx-bg text-nx-text-primary transition-[opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${fadingOut
          ? "pointer-events-none scale-[0.985] opacity-0"
          : "opacity-100"
          }`}
      >
        {/* Ambient radial atmosphere (no backdrop-filter on full-screen root) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 36% 28%, var(--nx-accent-subtle) 0%, transparent 46%), radial-gradient(circle at 65% 74%, var(--nx-accent-subtle) 0%, transparent 48%)",
          }}
        />

        {/* Subtle 4-corner viewfinder brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-6"
        >
          <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l border-t border-nx-border-strong/60" />
          <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r border-t border-nx-border-strong/60" />
          <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b border-l border-nx-border-strong/60" />
          <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b border-r border-nx-border-strong/60" />
        </div>

        {/* Central 21st.dev-inspired Fibonacci dotted Globe SVG motif (zero <canvas>) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 580"
          className="pointer-events-none absolute h-[min(94vw,780px)] w-[min(100vw,1000px)] opacity-95"
          fill="none"
        >
          <defs>
            <radialGradient id="nx-preloader-core" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0.12" />
              <stop offset="65%" stopColor="var(--nx-accent)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nx-preloader-rim" cx="32%" cy="28%" r="68%">
              <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0.88" />
              <stop offset="48%" stopColor="var(--nx-accent)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0.06" />
            </radialGradient>
            <linearGradient id="nx-preloader-wave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0.05" />
              <stop offset="50%" stopColor="var(--nx-accent)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Faint inner depth sphere */}
          <circle cx="400" cy="290" r="220" fill="url(#nx-preloader-core)" />

          {/* Dual tilted orbital rings matching Phase 12 (1.175R & 1.30R) */}
          <ellipse
            cx="400"
            cy="290"
            rx="263"
            ry="104"
            transform="rotate(-12 400 290)"
            stroke="url(#nx-preloader-rim)"
            strokeWidth="1.25"
            opacity="0.58"
          />
          <ellipse
            cx="400"
            cy="290"
            rx="291"
            ry="128"
            transform="rotate(21 400 290)"
            stroke="var(--nx-text-secondary)"
            strokeWidth="0.95"
            strokeDasharray="2 5"
            opacity="0.34"
          />

          {/* Subtle foreground intelligence wave */}
          <path
            d="M 20 508 Q 210 472 400 506 T 780 492"
            stroke="url(#nx-preloader-wave)"
            strokeWidth="1.2"
          />

          {/* 3D-projected Fibonacci dotted sphere */}
          {SPHERE_PARTICLES.map((p, idx) => (
            <circle
              key={idx}
              cx={p.cx}
              cy={p.cy}
              r={p.r}
              fill={p.front ? "var(--nx-accent)" : "var(--nx-text-secondary)"}
              opacity={p.opacity}
            />
          ))}
        </svg>

        {/* Foreground centered content */}
        <div className="relative z-10 flex w-[calc(100%-2rem)] max-w-[460px] flex-col items-center text-center">
          {/* Brand emblem + NEXORA wordmark */}
          <div className="flex flex-col items-center">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-nx-accent/45 bg-nx-surface/90 text-lg font-bold tracking-tight text-nx-accent shadow-[0_0_24px_var(--nx-accent-glow)]"
            >
              N
            </span>

            <div className="mt-4 flex items-start gap-0.5">
              <span className="font-heading text-2xl font-semibold tracking-[0.28em] text-nx-text-primary sm:text-[28px]">
                NEXORA
              </span>
              <span className="mt-0.5 text-[9px] font-medium tracking-normal text-nx-text-secondary">
                TM
              </span>
            </div>

            <div className="mt-2 flex w-full max-w-[300px] items-center gap-3">
              <span className="h-px flex-1 bg-nx-border-strong/70" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-nx-text-secondary uppercase">
                Adaptive AI Workspace
              </span>
              <span className="h-px flex-1 bg-nx-border-strong/70" />
            </div>
          </div>

          {/* Liquid Glass status panel */}
          <div className="nx-glass-panel mt-7 flex w-full items-center gap-4 rounded-[20px] px-5 py-4 text-left sm:px-6 sm:py-5">
            {/* 3-layer isometric icon */}
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center pr-1"
            >
              <svg
                viewBox="0 0 44 44"
                className="h-10 w-10"
                fill="none"
              >
                <path
                  d="M22 25L40 33L22 41L4 33L22 25Z"
                  fill="var(--nx-accent)"
                  fillOpacity="0.16"
                  stroke="var(--nx-accent)"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <path
                  d="M22 15L40 23L22 31L4 23L22 15Z"
                  fill="var(--nx-accent)"
                  fillOpacity="0.22"
                  stroke="var(--nx-accent)"
                  strokeOpacity="0.72"
                  strokeWidth="1.2"
                />
                <path
                  d="M22 5L40 13L22 21L4 13L22 5Z"
                  fill="var(--nx-accent)"
                  fillOpacity="0.28"
                  stroke="var(--nx-accent)"
                  strokeWidth="1.4"
                />
              </svg>
            </div>

            <span
              aria-hidden="true"
              className="h-10 w-px shrink-0 bg-nx-border-strong/70"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-base font-medium tracking-tight text-nx-text-primary sm:text-[18px]">
                {headline}
              </p>
              <div className="mt-1 flex items-center gap-2 text-xs text-nx-text-secondary">
                <span className="truncate">{subtitle}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 items-center gap-1"
                >
                  {[0, 1, 2].map((dotIdx) => (
                    <span
                      key={dotIdx}
                      className={`h-1 w-1 rounded-full bg-nx-accent ${prefersReducedMotion
                        ? "opacity-75"
                        : "animate-pulse motion-reduce:animate-none"
                        }`}
                      style={
                        prefersReducedMotion
                          ? undefined
                          : { animationDelay: `${dotIdx * 220}ms` }
                      }
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>

          {/* Thin progress line + percentage */}
          <div className="mt-5 flex w-full items-center gap-3">
            <div className="relative h-[3px] flex-1 overflow-visible rounded-full bg-nx-border-strong/60">
              <div
                className="relative h-full rounded-full bg-nx-accent transition-[width] duration-300 ease-out motion-reduce:transition-none"
                style={{ width: `${clampedPct}%` }}
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-nx-accent shadow-[0_0_10px_var(--nx-accent)]"
                />
              </div>
            </div>
            <span className="w-9 text-right font-mono text-xs font-medium tabular-nums text-nx-text-secondary">
              {clampedPct}%
            </span>
          </div>

          {/* 4 stage indicators */}
          <ol
            aria-label="Workspace initialization stages"
            className="mt-5 flex w-full items-center justify-between gap-1.5 text-[11px]"
          >
            {PRELOADER_STAGES.map((stage, index) => {
              const isCompleted = index < activeStageIndex;
              const isCurrent = index === activeStageIndex;

              return (
                <li
                  key={stage.id}
                  data-preloader-stage={stage.id}
                  data-stage-state={
                    isCompleted
                      ? "completed"
                      : isCurrent
                        ? "active"
                        : "pending"
                  }
                  className="flex min-w-0 flex-1 items-center gap-1.5"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] transition-colors ${isCompleted
                      ? "border-nx-accent bg-nx-accent/20 text-nx-accent"
                      : isCurrent
                        ? "border-nx-accent bg-nx-accent/10 shadow-[0_0_8px_var(--nx-accent-glow)]"
                        : "border-nx-border-strong/70 bg-transparent"
                      }`}
                  >
                    {isCompleted ? (
                      <svg
                        viewBox="0 0 12 12"
                        className="h-2.5 w-2.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2.5 6.2L5 8.5L9.5 3.5" />
                      </svg>
                    ) : isCurrent ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-nx-accent" />
                    ) : null}
                  </span>
                  <span
                    className={`truncate ${isCompleted || isCurrent
                      ? "font-medium text-nx-text-primary"
                      : "text-nx-text-secondary/75"
                      }`}
                  >
                    {stage.label}
                  </span>
                  {index < PRELOADER_STAGES.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="hidden h-px flex-1 bg-nx-border-strong/50 sm:block"
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </>
  );

  if (mounted && typeof document !== "undefined" && document.body) {
    return createPortal(overlay, document.body);
  }

  return overlay;
}
