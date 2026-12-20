"use client";

import { useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MotionReveal } from "@/components/motion/reveal";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Container } from "@/components/ui/container";
import { PLAYGROUND_SCENARIOS } from "@/config/site";
import {
  readPlaygroundLibraryHandoff,
  type LibraryHandoffPayload,
} from "@/lib/prompt-library-handoff";

const STORAGE_KEY = "nexora:playground-saved-prompts";

export interface SavedPlaygroundPrompt {
  key: string;
  scenarioId: string;
  scenarioTitle: string;
  variantId: string;
  variantLabel: string;
  savedAt: string;
}

const EMPTY_SAVED: SavedPlaygroundPrompt[] = [];
const storeListeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedParsed: SavedPlaygroundPrompt[] = EMPTY_SAVED;

function parseSavedRaw(raw: string | null): SavedPlaygroundPrompt[] {
  if (!raw) return EMPTY_SAVED;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_SAVED;
    return parsed.filter(
      (item): item is SavedPlaygroundPrompt =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as SavedPlaygroundPrompt).key === "string" &&
        typeof (item as SavedPlaygroundPrompt).scenarioId === "string" &&
        typeof (item as SavedPlaygroundPrompt).variantId === "string",
    );
  } catch {
    return EMPTY_SAVED;
  }
}

function getSavedPromptsSnapshot(): SavedPlaygroundPrompt[] {
  if (typeof window === "undefined") return EMPTY_SAVED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parseSavedRaw(raw);
    }
    return cachedParsed;
  } catch {
    return cachedParsed;
  }
}

function getServerSavedPromptsSnapshot(): SavedPlaygroundPrompt[] {
  return EMPTY_SAVED;
}

function subscribeSavedPrompts(onStoreChange: () => void): () => void {
  storeListeners.add(onStoreChange);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      onStoreChange();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    storeListeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function notifyStoreListeners() {
  for (const listener of storeListeners) {
    listener();
  }
}

const emptyHandoffSubscribe = () => () => {};
let cachedPlaygroundHandoffKey: string | null | undefined;
let cachedPlaygroundHandoffValue: LibraryHandoffPayload | null = null;

function getPlaygroundHandoffSnapshot(): LibraryHandoffPayload | null {
  if (typeof window === "undefined") return null;
  if (!window.location.search.includes("fromLibrary=playground")) return null;
  const raw = readPlaygroundLibraryHandoff();
  const nextKey = raw ? raw.transferredAt : null;
  if (nextKey !== cachedPlaygroundHandoffKey) {
    cachedPlaygroundHandoffKey = nextKey;
    cachedPlaygroundHandoffValue = raw;
  }
  return cachedPlaygroundHandoffValue;
}

export function PlaygroundSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const libraryHandoff = useSyncExternalStore(
    emptyHandoffSubscribe,
    getPlaygroundHandoffSnapshot,
    () => null,
  );
  const [dismissedHandoff, setDismissedHandoff] = useState(false);
  const [scenarioId, setScenarioId] = useState<string>(
    PLAYGROUND_SCENARIOS[0].id,
  );
  const [variantId, setVariantId] = useState<string>(
    PLAYGROUND_SCENARIOS[0].variants[0].id,
  );
  const savedPrompts = useSyncExternalStore(
    subscribeSavedPrompts,
    getSavedPromptsSnapshot,
    getServerSavedPromptsSnapshot,
  );
  const [storageFeedback, setStorageFeedback] = useState<string | null>(null);

  const scenario =
    PLAYGROUND_SCENARIOS.find((item) => item.id === scenarioId) ??
    PLAYGROUND_SCENARIOS[0];
  const activeVariant =
    scenario.variants.find((item) => item.id === variantId) ??
    scenario.variants[0];

  const currentKey = `${scenario.id}:${activeVariant.id}`;
  const isSaved = savedPrompts.some((entry) => entry.key === currentKey);

  const handleSelectScenario = (nextScenarioId: string) => {
    const targetScenario =
      PLAYGROUND_SCENARIOS.find((item) => item.id === nextScenarioId) ??
      PLAYGROUND_SCENARIOS[0];
    setScenarioId(targetScenario.id);
    setVariantId(targetScenario.variants[0].id);
    setStorageFeedback(null);
    dispatchRiverPulse("experimentation", 0.55);
  };

  const handleSelectVariant = (nextVariantId: string) => {
    setVariantId(nextVariantId);
    setStorageFeedback(null);
    dispatchRiverPulse("experimentation", 0.45);
  };

  const handleToggleSave = () => {
    const alreadyExists = savedPrompts.some((entry) => entry.key === currentKey);
    const nextList = alreadyExists
      ? savedPrompts.filter((entry) => entry.key !== currentKey)
      : [
          ...savedPrompts.filter((entry) => entry.key !== currentKey),
          {
            key: currentKey,
            scenarioId: scenario.id,
            scenarioTitle: scenario.title,
            variantId: activeVariant.id,
            variantLabel: activeVariant.label,
            savedAt: new Date().toISOString(),
          },
        ];

    try {
      const serialized = JSON.stringify(nextList);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      }
      cachedRaw = serialized;
      cachedParsed = nextList;
      notifyStoreListeners();
      setStorageFeedback(
        alreadyExists ? "Removed from local demo library" : "Saved locally",
      );
    } catch {
      cachedParsed = nextList;
      notifyStoreListeners();
      setStorageFeedback("Saved in session memory (storage unavailable)");
    }

    dispatchRiverPulse("experimentation", 0.9);
  };

  return (
    <section
      id="playground"
      data-river-stage="experimentation"
      aria-labelledby="playground-heading"
      className="relative border-b border-nx-border/70 py-10 sm:py-12 lg:py-12"
    >
      <Container>
        <MotionReveal className="space-y-4 lg:space-y-5">
          {/* Editorial Hero & Status Badge */}
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-nx-accent">
                Prompt Playground
              </p>

              <h2
                id="playground-heading"
                className="font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.03em] text-nx-text-primary sm:text-[2.25rem] xl:text-[2.5rem]"
              >
                Compare prompt variants side-by-side before{" "}
                <span className="text-nx-accent">you commit</span>
              </h2>

              <p className="max-w-lg text-[13.5px] leading-[1.55] text-nx-text-secondary sm:text-[0.93rem]">
                Evaluate original vs improved prompts, inspect trade-offs across
                structured variations, and save proven patterns locally.
              </p>
            </div>

            <div className="flex items-start lg:justify-end lg:pt-7">
              <div
                data-testid="playground-local-state-badge"
                className="nx-glass-pill inline-flex items-center gap-2 rounded-full border border-nx-border-strong/75 px-4 py-2 text-[12px] text-nx-text-secondary whitespace-nowrap"
              >
                <AnimatedIcon
                  name="database"
                  size={14}
                  animated={false}
                  className="text-nx-text-secondary"
                />
                <span>
                  Local Demo State{" "}
                  <span aria-hidden="true" className="mx-1 text-nx-accent">
                    ·
                  </span>{" "}
                  <span className="text-nx-text-primary">
                    Saved prompts ({savedPrompts.length})
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Preset Selector & Save Prompt Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Prompt presets"
              className="flex flex-wrap items-center gap-2.5"
            >
              {PLAYGROUND_SCENARIOS.map((item) => {
                const isSelected = item.id === scenario.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectScenario(item.id)}
                    className={`inline-flex min-h-[40px] max-md:min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-[12.5px] no-underline transition-[background-color,border-color,color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                      isSelected
                        ? "border-transparent bg-nx-accent font-semibold text-nx-accent-contrast shadow-[0_0_24px_-6px_var(--nx-accent-glow)] hover:bg-nx-accent-hover"
                        : "nx-glass-pill border-nx-border-strong/75 font-medium text-nx-text-primary hover:border-nx-accent/55"
                    }`}
                  >
                    <AnimatedIcon
                      name={item.icon}
                      size={15}
                      animated={false}
                      className={
                        isSelected
                          ? "text-nx-accent-contrast"
                          : "text-nx-text-secondary"
                      }
                    />
                    <span>{item.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {storageFeedback ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="font-mono text-[11px] text-nx-accent"
                >
                  {storageFeedback}
                </p>
              ) : null}

              <button
                type="button"
                onClick={handleToggleSave}
                aria-pressed={isSaved}
                className={`inline-flex min-h-[40px] max-md:min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-[12.5px] font-medium no-underline transition-[background-color,border-color,color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                  isSaved
                    ? "border-nx-accent bg-nx-accent/15 text-nx-accent shadow-[0_0_20px_-6px_var(--nx-accent-glow)]"
                    : "nx-glass-pill border-nx-border-strong/75 text-nx-text-primary hover:border-nx-accent/55"
                }`}
              >
                <AnimatedIcon
                  name={isSaved ? "bookmark-check" : "bookmark"}
                  size={15}
                  animated={false}
                  className={isSaved ? "text-nx-accent" : "text-nx-text-secondary"}
                />
                <span>{isSaved ? "Saved to Demo Library" : "Save Prompt"}</span>
              </button>
            </div>
          </div>

          {/* Optional Library Handoff Preview */}
          {libraryHandoff && !dismissedHandoff ? (
            <div
              data-testid="playground-library-handoff"
              className="nx-glass-panel flex flex-col justify-between gap-2 rounded-2xl border border-nx-accent/45 px-4 py-3 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                  Imported from Prompt Library · {libraryHandoff.category} — {libraryHandoff.title}
                </p>
                <p className="font-mono text-xs text-nx-text-primary/90">
                  {libraryHandoff.prompt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDismissedHandoff(true)}
                className="self-start shrink-0 cursor-pointer rounded-full border border-nx-border px-3 py-1 font-mono text-[11px] text-nx-text-secondary hover:text-nx-text-primary sm:self-center"
              >
                Dismiss
              </button>
            </div>
          ) : null}

          {/* Original Prompt vs Improved Prompt Panels */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
            {/* Left Panel — Original Prompt */}
            <article
              data-testid="playground-original-panel"
              className="nx-playground-baseline-card flex min-h-[126px] flex-col gap-3 rounded-[20px] p-4 sm:min-h-[146px] sm:p-5 lg:min-h-[164px]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.11em] text-nx-text-secondary">
                  Original Prompt
                </span>
                <span className="rounded-full border border-nx-border-strong/75 bg-nx-surface-elevated/70 px-3 py-0.5 text-[11px] font-medium text-nx-text-secondary">
                  Baseline
                </span>
              </div>
              <p className="font-mono text-[12.5px] leading-[1.64] text-nx-text-primary/90 sm:text-[13px]">
                {scenario.originalPrompt}
              </p>
            </article>

            {/* Right Panel — Improved Prompt */}
            <article
              data-testid="playground-improved-panel"
              className="nx-playground-improved-card flex min-h-[126px] flex-col gap-3 rounded-[20px] p-4 sm:min-h-[146px] sm:p-5 lg:min-h-[164px]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.11em] text-nx-accent">
                  Improved Prompt
                </span>
                <span className="rounded-full border border-nx-accent/55 bg-nx-accent-subtle px-3 py-0.5 text-[11px] font-medium text-nx-accent">
                  Coach Revised
                </span>
              </div>
              <p className="font-mono text-[12.5px] leading-[1.64] text-nx-text-primary sm:text-[13px]">
                {scenario.improvedPrompt}
              </p>
            </article>
          </div>

          {/* Prompt Variations & Output Comparison Dashboard */}
          <div
            data-testid="playground-comparison-dashboard"
            className="nx-playground-dashboard rounded-[22px] p-4 sm:p-5"
          >
            {/* Header + 3 Variation Tabs */}
            <div className="flex flex-col justify-between gap-3 border-b border-nx-border/75 pb-3.5 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-nx-accent/35 bg-nx-accent/10 text-nx-accent">
                  <AnimatedIcon
                    name="message-square-diff"
                    size={16}
                    animated={false}
                  />
                </span>
                <h3 className="font-heading text-base font-semibold text-nx-text-primary sm:text-[1.125rem]">
                  Prompt Variations &amp; Output Comparison
                </h3>
              </div>

              <div
                role="tablist"
                aria-label="Prompt variation strategies"
                className="flex flex-wrap items-center gap-2"
              >
                {scenario.variants.map((variant, index) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      id={`playground-tab-${variant.id}`}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      aria-controls={`playground-panel-${variant.id}`}
                      onClick={() => handleSelectVariant(variant.id)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowRight") {
                          event.preventDefault();
                          const next =
                            scenario.variants[
                              (index + 1) % scenario.variants.length
                            ];
                          handleSelectVariant(next.id);
                        } else if (event.key === "ArrowLeft") {
                          event.preventDefault();
                          const prev =
                            scenario.variants[
                              (index - 1 + scenario.variants.length) %
                                scenario.variants.length
                            ];
                          handleSelectVariant(prev.id);
                        }
                      }}
                      className={`inline-flex min-h-[38px] max-md:min-h-[44px] cursor-pointer items-center rounded-full border px-4 py-1.5 text-[12.5px] no-underline transition-[background-color,border-color,color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                        selected
                          ? "border-transparent bg-nx-accent font-semibold text-nx-accent-contrast shadow-[0_0_22px_-6px_var(--nx-accent-glow)] hover:bg-nx-accent-hover"
                          : "nx-glass-pill border-nx-border font-medium text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                      }`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dual Nested Comparison Panels */}
            <motion.div
              key={`${scenario.id}:${activeVariant.id}`}
              id={`playground-panel-${activeVariant.id}`}
              role="tabpanel"
              aria-labelledby={`playground-tab-${activeVariant.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0.35, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
              }
              className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2"
            >
              {/* Left Inner Card — Selected Variation Prompt */}
              <div
                data-testid="playground-variation-prompt"
                className="nx-playground-inner-card flex min-h-[138px] flex-col gap-2.5 rounded-[16px] p-4"
              >
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.11em] text-nx-text-secondary">
                  Selected Variation Prompt ({activeVariant.label})
                </span>
                <dl className="space-y-1 font-mono text-[12px] leading-[1.58] sm:text-[12.5px]">
                  {activeVariant.structuredLines.map((line) => (
                    <div key={line.label} className="break-words">
                      <dt className="inline font-semibold text-nx-accent">
                        {line.label}:
                      </dt>{" "}
                      <dd className="inline text-nx-text-primary">
                        {line.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Right Inner Card — Simulated Output Behavior */}
              <div
                data-testid="playground-output-behavior"
                className="nx-playground-inner-card flex min-h-[138px] flex-col justify-between gap-3 rounded-[16px] p-4"
              >
                <div className="space-y-2.5">
                  <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.11em] text-nx-text-secondary">
                    Simulated Output Behavior
                  </span>
                  <p className="text-[13px] leading-[1.56] text-nx-text-primary sm:text-[13.5px]">
                    {activeVariant.outputSummary}
                  </p>
                </div>
                <div className="border-t border-nx-border/75 pt-2.5 text-[12.5px] leading-relaxed text-nx-text-secondary">
                  <span className="font-semibold text-nx-accent">
                    Trade-off:
                  </span>{" "}
                  <span>{activeVariant.tradeOff}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
