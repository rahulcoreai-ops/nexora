"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { AdaptiveIntelligenceVisual } from "@/components/marketing/adaptive-intelligence-visual";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import {
  HERO_PROMPT_SCENARIOS,
  PROCESSING_STAGES,
  getStageStatus,
  useHeroSimulation,
} from "@/components/marketing/hero-simulation";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";
import { GlassSurface } from "@/components/ui/glass-surface";

const SIDEBAR_ITEMS: readonly {
  label: string;
  icon: AnimatedIconName;
  active?: boolean;
}[] = [
  { label: "Home", icon: "compass", active: true },
  { label: "AI Chat", icon: "message-square-code" },
  { label: "Prompt Coach", icon: "sparkles" },
  { label: "Academy", icon: "graduation-cap" },
  { label: "Playground", icon: "layers" },
  { label: "Projects", icon: "terminal" },
  { label: "Memory", icon: "brain" },
];

export type WorkspacePreviewMode = "responsive" | "desktop" | "tablet" | "mobile";

interface NexoraWorkspacePreviewProps {
  mode?: WorkspacePreviewMode;
  interactive?: boolean;
  elevatedPerspective?: boolean;
  className?: string;
}

const subscribeReducedMotion = (onStoreChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
};

const getReducedMotionSnapshot = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export function NexoraWorkspacePreview({
  mode = "responsive",
  interactive = true,
  elevatedPerspective = false,
  className = "",
}: NexoraWorkspacePreviewProps) {
  const motionReduced = Boolean(useReducedMotion());
  const mediaReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
  const prefersReducedMotion = motionReduced || mediaReduced;
  const containerRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    if (!interactive || typeof document === "undefined") return;

    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [interactive]);

  useEffect(() => {
    if (!interactive || typeof IntersectionObserver === "undefined") return;
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [interactive]);

  const isPaused = isHovered || !isInView || !isTabVisible;

  const {
    scenario,
    phase,
    typedPrompt,
    progressPercent,
    selectScenario,
  } = useHeroSimulation({
    enabled: interactive,
    reducedMotion: prefersReducedMotion,
    paused: isPaused,
  });

  useEffect(() => {
    if (interactive && phase === "structuring") {
      dispatchRiverPulse("hero", 0.65);
    }
  }, [interactive, phase]);

  const showSidebar = mode === "desktop" || mode === "responsive";
  const sidebarVisibilityClass =
    mode === "desktop"
      ? "flex"
      : mode === "responsive"
        ? "hidden md:flex"
        : "hidden";

  const isCompactMobile = mode === "mobile";
  const isProcessingActive =
    phase === "understanding" ||
    phase === "identifying" ||
    phase === "structuring" ||
    phase === "preparing";
  const showCoachPreview =
    phase === "structuring" || phase === "preparing" || phase === "completed";

  const statusBadgeText =
    phase === "completed"
      ? "Ready to execute"
      : isProcessingActive
        ? "Processing..."
        : isPaused && interactive
          ? "Paused · Demo"
          : "Simulated Demo";

  return (
    <div
      ref={containerRef}
      onMouseEnter={interactive ? () => setIsHovered(true) : undefined}
      onMouseLeave={interactive ? () => setIsHovered(false) : undefined}
      className={elevatedPerspective ? "nx-perspective-stage" : undefined}
    >
      <GlassSurface
        variant="shell"
        data-testid={`workspace-preview-${mode}`}
        data-simulation-phase={phase}
        className={`relative rounded-[28px] p-2 sm:p-2.5 ${
          elevatedPerspective ? "nx-tilt-3d" : ""
        } ${className}`.trim()}
      >
        {/* Inner Translucent Workspace Panel */}
        <div className="nx-glass-panel overflow-hidden rounded-[21px]">
          {/* Window Top Chrome */}
          <div className="flex items-center justify-between gap-2 border-b border-nx-border/75 bg-nx-bg-secondary/70 px-3.5 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-[#FF5F57]/90" />
                <span className="size-2.5 rounded-full bg-[#FEBC2E]/90" />
                <span className="size-2.5 rounded-full bg-[#28C840]/90" />
              </div>
              <span className="truncate font-mono text-[11px] text-nx-text-secondary">
                {isCompactMobile ? "NEXORA Mobile" : "NEXORA Workspace · Demo"}
              </span>
            </div>

            <span className="nx-glass-pill inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] font-medium text-nx-text-primary">
              <span>Adaptive AI</span>
              <AnimatedIcon
                name="audio-lines"
                size={12}
                animated={false}
                className="text-nx-accent"
              />
            </span>
          </div>

          <div className="flex min-w-0">
            {/* Translucent Sidebar Navigation */}
            {showSidebar ? (
              <aside
                aria-label="Workspace preview navigation"
                className={`${sidebarVisibilityClass} w-44 shrink-0 flex-col justify-between border-r border-nx-border/70 bg-nx-bg-secondary/60 p-3.5 lg:w-48`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1.5 py-0.5">
                    <NexoraMark className="size-5" />
                    <span className="font-heading text-xs font-semibold tracking-[0.06em] text-nx-text-primary">
                      NEXORA
                    </span>
                  </div>

                  <ul className="space-y-1">
                    {SIDEBAR_ITEMS.map((item) => (
                      <li key={item.label}>
                        <span
                          className={`flex items-center gap-2.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                            item.active
                              ? "nx-accent-glow bg-nx-accent text-nx-accent-contrast"
                              : "text-nx-text-secondary"
                          }`}
                        >
                          <AnimatedIcon
                            name={item.icon}
                            size={13}
                            animated={false}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="nx-glass-pill mt-6 flex items-center gap-2 rounded-2xl p-2">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-nx-surface-elevated font-mono text-[10px] font-semibold text-nx-text-primary">
                    AR
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-medium text-nx-text-primary">
                      Demo Workspace
                    </span>
                    <span className="block truncate font-mono text-[10px] text-nx-text-secondary">
                      Free Explorer
                    </span>
                  </span>
                </div>
              </aside>
            ) : null}

            {/* Main Workspace Canvas */}
            <div className="min-w-0 flex-1 space-y-4 p-4 sm:p-6">
              {mode === "tablet" ? (
                <div className="flex flex-wrap items-center gap-1.5 border-b border-nx-border/70 pb-2.5">
                  {SIDEBAR_ITEMS.slice(0, 5).map((item) => (
                    <span
                      key={item.label}
                      className={`rounded-full px-2.5 py-1 font-mono text-[10px] ${
                        item.active
                          ? "bg-nx-accent text-nx-accent-contrast"
                          : "bg-nx-bg-secondary/80 text-nx-text-secondary"
                      }`}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Greeting / Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <p className="font-heading text-lg font-semibold tracking-tight text-nx-text-primary sm:text-xl">
                    Good morning, Builder
                  </p>
                  <p className="text-xs text-nx-text-secondary sm:text-sm">
                    What would you like to create or learn today?
                  </p>
                </div>
                <span className="nx-glass-pill hidden shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] text-nx-text-secondary sm:inline-flex">
                  {scenario.contextTag}
                </span>
              </div>

              {/* Animated Frosted Prompt Input Surface */}
              <div
                aria-label="Simulated workspace prompt input"
                className="nx-glass-pill flex min-h-12 items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 transition-colors focus-within:border-nx-accent"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="shrink-0 font-mono text-base font-medium text-nx-text-secondary"
                  >
                    +
                  </span>
                  <p
                    data-testid={
                      interactive ? "hero-typed-prompt" : undefined
                    }
                    className="min-w-0 flex-1 truncate text-xs text-nx-text-primary sm:text-sm"
                  >
                    {typedPrompt.length > 0 ? (
                      <span>{typedPrompt}</span>
                    ) : (
                      <span className="text-nx-text-secondary">
                        Describe your goal...
                      </span>
                    )}
                    {interactive && !prefersReducedMotion ? (
                      <span
                        aria-hidden="true"
                        className="nx-caret ml-0.5 inline-block h-4 w-[2px] align-middle bg-nx-accent"
                      />
                    ) : null}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="nx-accent-glow inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast"
                >
                  <AnimatedIcon name="arrow-right" size={14} animated={false} />
                </span>
              </div>

              {/* Category / Scenario Controls */}
              <div
                className={
                  isCompactMobile
                    ? "grid grid-cols-2 gap-2"
                    : "grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
                }
              >
                {HERO_PROMPT_SCENARIOS.map((category) => {
                  const selected = category.id === scenario.id;
                  if (!interactive) {
                    return (
                      <span
                        key={category.id}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium whitespace-nowrap ${
                          selected
                            ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-accent"
                            : "border-nx-border bg-nx-bg-secondary/70 text-nx-text-secondary"
                        }`}
                      >
                        <AnimatedIcon
                          name={category.icon}
                          size={12}
                          animated={false}
                          className="text-nx-accent"
                        />
                        <span>{category.label}</span>
                      </span>
                    );
                  }

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => selectScenario(category.id)}
                      aria-pressed={selected}
                      className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                        selected
                          ? "border-nx-accent/65 bg-nx-accent-subtle text-nx-text-primary"
                          : "border-nx-border bg-nx-bg-secondary/65 text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                      }`}
                    >
                      <AnimatedIcon
                        name={category.icon}
                        size={12}
                        animated={false}
                        className={selected ? "text-nx-accent" : "text-nx-text-secondary"}
                      />
                      <span>{category.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* AI Requirement Discovery — 4-Stage Processing Simulation */}
              <GlassSurface
                variant="panel"
                className="space-y-3.5 rounded-2xl p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`inline-block size-3.5 rounded-full border-2 ${
                        phase === "completed"
                          ? "border-nx-accent bg-nx-accent/25"
                          : isProcessingActive
                            ? "animate-spin border-nx-accent border-t-transparent motion-reduce:animate-none"
                            : "border-dashed border-nx-text-secondary"
                      }`}
                    />
                    <span className="font-heading text-xs font-semibold text-nx-text-primary sm:text-sm">
                      AI Requirement Discovery
                    </span>
                  </div>

                  <span
                    data-testid={
                      interactive ? "hero-discovery-status" : undefined
                    }
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                      phase === "completed"
                        ? "border-nx-accent/60 bg-nx-accent-subtle text-nx-accent"
                        : isProcessingActive
                          ? "border-nx-accent/35 bg-nx-bg-secondary text-nx-text-primary"
                          : "border-nx-border bg-nx-bg-secondary text-nx-text-secondary"
                    }`}
                  >
                    {statusBadgeText}
                  </span>
                </div>

                {/* Progress Bar */}
                <div
                  role="progressbar"
                  aria-label="Simulated prompt discovery progress"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 w-full overflow-hidden rounded-full bg-nx-bg-secondary"
                >
                  <div
                    className="h-full rounded-full bg-nx-accent transition-[width] duration-700 ease-out motion-reduce:transition-none"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <ul className="min-w-0 flex-1 space-y-1.5">
                    {PROCESSING_STAGES.map((stage) => {
                      const status = getStageStatus(stage.id, phase);
                      return (
                        <li
                          key={stage.id}
                          data-stage={stage.id}
                          data-status={status}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1 text-xs transition-colors duration-200 ${
                            status === "active"
                              ? "border-nx-accent/45 bg-nx-accent-subtle text-nx-text-primary"
                              : status === "done"
                                ? "border-transparent bg-transparent text-nx-text-primary"
                                : "border-transparent bg-transparent text-nx-text-secondary/80"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`inline-flex size-4 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                                status === "done"
                                  ? "border-nx-accent bg-nx-accent-subtle text-nx-accent"
                                  : status === "active"
                                    ? "animate-pulse border-nx-accent bg-nx-accent/20 text-nx-accent motion-reduce:animate-none"
                                    : "border-nx-border-strong text-nx-text-secondary"
                              }`}
                            >
                              {status === "done"
                                ? "✓"
                                : status === "active"
                                  ? "•"
                                  : "○"}
                            </span>
                            <span className="truncate">{stage.label}</span>
                          </span>
                          <span className="hidden shrink-0 font-mono text-[10px] text-nx-text-secondary sm:inline">
                            {status === "done"
                              ? "Done"
                              : status === "active"
                                ? stage.code
                                : "Queued"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Synchronized 3-Layer Adaptive Intelligence Glass Visual */}
                  {!isCompactMobile ? (
                    <AdaptiveIntelligenceVisual
                      phase={phase}
                      paused={isPaused || !interactive}
                      reducedMotion={prefersReducedMotion}
                    />
                  ) : null}
                </div>

                {/* Fixed-height Prompt Coach Reveal Slot (prevents layout shifts) */}
                <div className="min-h-[58px] rounded-xl border border-nx-border/80 bg-nx-bg-secondary/75 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-nx-accent">
                      Prompt Coach Preview
                    </span>
                    <span className="font-mono text-[10px] text-nx-text-secondary">
                      {phase === "completed" ? "Simulated" : "Preview"}
                    </span>
                  </div>
                  <p
                    className={`mt-1 line-clamp-2 text-[11px] leading-relaxed transition-opacity duration-200 motion-reduce:transition-none ${
                      showCoachPreview
                        ? "text-nx-text-primary opacity-100"
                        : "text-nx-text-secondary opacity-75"
                    }`}
                  >
                    {showCoachPreview
                      ? scenario.improvedPrompt
                      : `Scoping requirements: ${scenario.requirements.join(" · ")}`}
                  </p>
                </div>
              </GlassSurface>
            </div>
          </div>
        </div>
      </GlassSurface>
    </div>
  );
}
