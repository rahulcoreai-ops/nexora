"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { MotionReveal } from "@/components/motion/reveal";
import { AcademyCardStack } from "@/components/marketing/academy-card-stack";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ACADEMY_DECK_CARDS, ACADEMY_TIERS } from "@/config/site";

const AUTO_CYCLE_INTERVAL_MS = 2750;

const subscribeReduced = (cb: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getReducedSnapshot = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export function AcademySection() {
  const hookReduced = Boolean(useReducedMotion());
  const mediaReduced = useSyncExternalStore(
    subscribeReduced,
    getReducedSnapshot,
    () => false,
  );
  const prefersReducedMotion = hookReduced || mediaReduced;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [deckIndex, setDeckIndex] = useState(0);
  const [autoCycleEnabled, setAutoCycleEnabled] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== "undefined" ? document.visibilityState !== "hidden" : true,
  );

  const sectionRef = useRef<HTMLElement>(null);
  const activeTier = ACADEMY_TIERS[selectedIndex] ?? ACADEMY_TIERS[0];

  // Track viewport visibility for sequential 3D depth card progression
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(
            entry.isIntersecting &&
              (entry.intersectionRatio >= 0.05 || entry.intersectionRect.height >= 80),
          );
        }
      },
      { threshold: [0, 0.05, 0.12, 0.25] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pause sequential card transitions when browser tab is backgrounded
  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState !== "hidden");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const isCyclingActive =
    autoCycleEnabled &&
    isInView &&
    isTabVisible &&
    !isHovered &&
    !prefersReducedMotion;

  // Deterministic cancellable timeout advancing sequentially across all 6 cards:
  // 0 (Beginner) -> 1 (Intermediate) -> 2 (Advanced) -> 3 (Pro) -> 4 (Master) -> 5 (Prompt Library) -> 0
  useEffect(() => {
    if (!isCyclingActive) return;

    const timer = window.setTimeout(() => {
      const nextDeck = (deckIndex + 1) % ACADEMY_DECK_CARDS.length;
      setDeckIndex(nextDeck);
      if (nextDeck < ACADEMY_TIERS.length) {
        setSelectedIndex(nextDeck);
      }
    }, AUTO_CYCLE_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [isCyclingActive, deckIndex]);

  const handleManualTierSelect = (index: number) => {
    const safeIdx = ((index % ACADEMY_TIERS.length) + ACADEMY_TIERS.length) % ACADEMY_TIERS.length;
    setSelectedIndex(safeIdx);
    setDeckIndex(safeIdx);
    setAutoCycleEnabled(false);
    dispatchRiverPulse("application", 0.65);
  };

  return (
    <section
      ref={sectionRef}
      id="academy"
      data-river-stage="application"
      aria-labelledby="academy-heading"
      data-auto-cycling={isCyclingActive ? "true" : "false"}
      className="relative border-b border-nx-border/70 py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <MotionReveal className="space-y-8 lg:space-y-10">
          {/* Upper Two-Column Hero & Sequential 3D Tier Stack */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
            {/* Left Academy Editorial Column + CTAs + 5-Tier Selector */}
            <div className="space-y-5 lg:col-span-6">
              <div className="space-y-3">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-nx-accent">
                  Prompt Engineering Academy
                </p>

                <h2
                  id="academy-heading"
                  className="font-heading text-[1.95rem] font-semibold leading-[1.09] tracking-[-0.03em] text-nx-text-primary sm:text-[2.35rem] xl:text-[2.65rem]"
                >
                  Five structured stages from clear briefs to{" "}
                  <span className="text-nx-accent">AI system design</span>
                </h2>

                <p className="max-w-lg text-[14px] leading-[1.58] text-nx-text-secondary sm:text-[0.95rem]">
                  Learn through practical challenges, guided prompt exercises,
                  short diagnostic quizzes, and rubric-verified milestones.
                </p>
              </div>

              {/* Primary + Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    handleManualTierSelect(
                      selectedIndex === 0 ? 1 : 0,
                    );
                  }}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-nx-accent px-5 py-2 text-[13px] font-semibold text-nx-accent-contrast shadow-[0_0_24px_-4px_var(--nx-accent-glow)] transition-colors hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  <AnimatedIcon name="play" size={14} animated={false} />
                  <span>Explore Academy</span>
                </button>

                <ButtonLink
                  href="#how-it-works"
                  variant="secondary"
                  size="md"
                  className="nx-glass-pill min-h-[42px] rounded-full border border-nx-border-strong/75 px-5 text-[13px] font-medium text-nx-text-primary"
                >
                  <AnimatedIcon name="book-open" size={14} animated={false} />
                  <span>How It Works</span>
                </ButtonLink>
              </div>

              {/* Five Interactive Learning Tier Selector Pills */}
              <div
                role="tablist"
                aria-label="Prompt Engineering Academy tiers"
                className="flex flex-wrap items-center gap-2 pt-2"
              >
                {ACADEMY_TIERS.map((tier, index) => {
                  const selected = index === selectedIndex;
                  return (
                    <button
                      key={tier.id}
                      id={`academy-tab-${tier.id}`}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      aria-controls={`academy-panel-${tier.id}`}
                      onClick={() => handleManualTierSelect(index)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowRight") {
                          event.preventDefault();
                          handleManualTierSelect(index + 1);
                        } else if (event.key === "ArrowLeft") {
                          event.preventDefault();
                          handleManualTierSelect(index - 1);
                        }
                      }}
                      className={`inline-flex min-h-[38px] max-md:min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                        selected
                          ? "border-nx-accent bg-nx-accent font-semibold text-nx-accent-contrast shadow-[0_0_20px_-4px_var(--nx-accent-glow)]"
                          : "border-nx-border bg-nx-surface/75 text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                      }`}
                    >
                      <span className="font-mono text-[10.5px] opacity-80">
                        0{index + 1}
                      </span>
                      <span>{tier.level}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column — Sequential 6-Card 3D Floating Card Progression Stack */}
            <div className="flex flex-col items-center lg:col-span-6">
              <AcademyCardStack
                cards={ACADEMY_DECK_CARDS}
                activeIndex={deckIndex}
                onSelectCard={handleManualTierSelect}
                onHoverChange={setIsHovered}
                prefersReducedMotion={prefersReducedMotion}
              />

              {/* Compact Progress Attribution Pill + Subtle Motion Cycle Control */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-nx-border bg-nx-surface/80 px-4 py-1.5 text-[11.5px] text-nx-text-secondary">
                  <AnimatedIcon
                    name="graduation-cap"
                    size={14}
                    animated={false}
                    className="text-nx-accent"
                  />
                  <span>
                    Skill-based progress{" "}
                    <span aria-hidden="true" className="mx-1 text-nx-accent">
                      •
                    </span>{" "}
                    Rubric verified{" "}
                    <span aria-hidden="true" className="mx-1 text-nx-accent">
                      •
                    </span>{" "}
                    Illustrative milestones
                  </span>
                </div>

                {!prefersReducedMotion ? (
                  <button
                    type="button"
                    onClick={() => setAutoCycleEnabled((v) => !v)}
                    aria-pressed={autoCycleEnabled}
                    aria-label={
                      autoCycleEnabled
                        ? "Pause sequential card progression"
                        : "Resume sequential card progression"
                    }
                    className="inline-flex min-h-[32px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-full border border-nx-border bg-nx-surface/80 px-3 py-1 font-mono text-[10px] text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
                  >
                    <AnimatedIcon
                      name={autoCycleEnabled ? "eye" : "play"}
                      size={11}
                      animated={false}
                    />
                    <span>{autoCycleEnabled ? "Auto Stage" : "Resume Auto"}</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          {/* Bottom Track Dashboard Panel (Matches Reference Beginner Track Card Layout) */}
          <div
            id={`academy-panel-${activeTier.id}`}
            role="tabpanel"
            aria-labelledby={`academy-tab-${activeTier.id}`}
            className="nx-academy-dashboard rounded-[22px] p-5 sm:p-6"
          >
            {/* Header Row */}
            <div className="flex flex-col justify-between gap-5 border-b border-nx-border/75 pb-5 lg:flex-row lg:items-center">
              <div className="flex items-start gap-3.5 sm:items-center">
                <div className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-nx-accent/40 bg-nx-accent/12 text-nx-accent shadow-[0_0_22px_-8px_var(--nx-accent-glow)]">
                  <AnimatedIcon name="graduation-cap" size={20} animated={false} />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading text-lg font-semibold text-nx-text-primary sm:text-xl">
                      {activeTier.level} Track
                    </h3>
                    <span className="rounded-full border border-nx-accent/40 bg-nx-accent-subtle px-2.5 py-0.5 text-[11px] font-medium text-nx-accent">
                      Illustrative Progress
                    </span>
                  </div>
                  <p className="text-[13px] text-nx-text-secondary sm:text-sm">
                    {activeTier.focus}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <div className="w-full min-w-[200px] sm:w-[230px] space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-nx-text-secondary">
                    <span>Track Readiness</span>
                    <span className="font-mono font-medium text-nx-text-primary">
                      {activeTier.progressPercent}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={activeTier.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${activeTier.level} track progress`}
                    className="h-2 w-full overflow-hidden rounded-full bg-nx-surface-elevated/80"
                  >
                    <div
                      className="h-full rounded-full bg-nx-accent shadow-[0_0_12px_var(--nx-accent-glow)] transition-[width] duration-300"
                      style={{ width: `${activeTier.progressPercent}%` }}
                    />
                  </div>
                </div>

                <ButtonLink
                  href="#playground"
                  variant="secondary"
                  size="md"
                  className="nx-glass-pill min-h-[40px] shrink-0 rounded-full border border-nx-border-strong px-4 text-[12.5px] font-medium text-nx-text-primary hover:border-nx-accent/60"
                >
                  <span>Continue Learning</span>
                  <AnimatedIcon name="arrow-up-right" size={14} animated={false} />
                </ButtonLink>
              </div>
            </div>

            {/* Four Curriculum Component Cards */}
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {/* Card 1 — Practical Challenge */}
              <div className="rounded-xl border border-nx-border bg-nx-surface/75 p-4 space-y-2.5 transition-colors hover:border-nx-border-strong">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-nx-border bg-nx-bg-secondary text-nx-accent">
                      <AnimatedIcon name="target" size={15} animated={false} />
                    </span>
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-nx-text-secondary">
                      Practical Challenge
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex size-5 items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast"
                  >
                    <AnimatedIcon name="check" size={11} animated={false} />
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-nx-text-primary">
                  {activeTier.challenge}
                </p>
              </div>

              {/* Card 2 — Prompt Exercise */}
              <div className="rounded-xl border border-nx-border bg-nx-surface/75 p-4 space-y-2.5 transition-colors hover:border-nx-border-strong">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-nx-border bg-nx-bg-secondary text-nx-accent">
                      <AnimatedIcon name="layers" size={15} animated={false} />
                    </span>
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-nx-text-secondary">
                      Prompt Exercise
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex size-5 items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast"
                  >
                    <AnimatedIcon name="check" size={11} animated={false} />
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-nx-text-primary">
                  {activeTier.exercise}
                </p>
              </div>

              {/* Card 3 — Quiz Check */}
              <div className="rounded-xl border border-nx-border bg-nx-surface/75 p-4 space-y-2.5 transition-colors hover:border-nx-border-strong">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-nx-border bg-nx-bg-secondary text-nx-accent">
                      <svg
                        aria-hidden="true"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                        <path d="M12 17h.01" />
                      </svg>
                    </span>
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-nx-text-secondary">
                      Quiz Check
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex size-5 items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast"
                  >
                    <AnimatedIcon name="check" size={11} animated={false} />
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-nx-text-primary">
                  {activeTier.quizSample}
                </p>
              </div>

              {/* Card 4 — Milestone */}
              <div className="rounded-xl border border-nx-border bg-nx-surface/75 p-4 space-y-2.5 transition-colors hover:border-nx-border-strong">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-nx-border bg-nx-bg-secondary text-nx-accent">
                      <AnimatedIcon name="flag" size={15} animated={false} />
                    </span>
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-nx-text-secondary">
                      Milestone
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex size-5 items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast"
                  >
                    <AnimatedIcon name="check" size={11} animated={false} />
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-nx-text-primary">
                  {activeTier.milestone}
                </p>
              </div>
            </div>
          </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
