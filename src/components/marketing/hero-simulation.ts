"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AnimatedIconName } from "@/components/ui/animated-icon";

export type DiscoveryPhase =
  | "typing"
  | "understanding"
  | "identifying"
  | "structuring"
  | "preparing"
  | "completed"
  | "resetting";

export interface HeroPromptScenario {
  id: "web-app" | "study" | "productivity" | "creative";
  label: string;
  icon: AnimatedIconName;
  prompt: string;
  contextTag: string;
  improvedPrompt: string;
  requirements: readonly string[];
}

export const HERO_PROMPT_SCENARIOS: readonly HeroPromptScenario[] = [
  {
    id: "web-app",
    label: "Web App",
    icon: "terminal",
    prompt: "Build a modern portfolio website for me.",
    contextTag: "Project: Portfolio · Scoped",
    improvedPrompt:
      "Design a responsive developer portfolio (360px–1440px) with 3 case-study pages, clear contact flow, and accessible contrast.",
    requirements: ["Audience & goals", "Case-study layout", "Responsive grid"],
  },
  {
    id: "study",
    label: "Study",
    icon: "graduation-cap",
    prompt: "Create a study plan for my Geography exam.",
    contextTag: "Academy: Study Plan · Scoped",
    improvedPrompt:
      "Build a 10-day Geography revision schedule covering physical systems, map analysis drills, and 3 timed recall quizzes.",
    requirements: ["Exam syllabus scope", "Active recall blocks", "Self-check quiz"],
  },
  {
    id: "productivity",
    label: "Productivity",
    icon: "sliders",
    prompt: "Design a responsive dashboard for my business.",
    contextTag: "Project: Operations · Scoped",
    improvedPrompt:
      "Outline a clean operations dashboard with weekly revenue metrics, mobile card reflow, and role-scoped data tables.",
    requirements: ["Primary KPIs", "Mobile table reflow", "Access boundaries"],
  },
  {
    id: "creative",
    label: "Creative",
    icon: "sparkles",
    prompt: "Help me improve this React application.",
    contextTag: "Workspace: Refactor · Scoped",
    improvedPrompt:
      "Audit TypeScript strictness, ARIA labels, and client-server boundaries before generating minimal, testable diffs.",
    requirements: ["Strict TypeScript", "Accessibility audit", "Minimal diff scope"],
  },
] as const;

export const SIMULATION_TIMINGS = {
  postTypingHoldMs: 1250,
  completedHoldMs: 2100,
  resetPauseMs: 550,
} as const;

const BASE_CHAR_CADENCE = [82, 98, 76, 110, 90, 106] as const;

/**
 * Deterministic natural typewriter cadence:
 * - Typical character: 76-110ms
 * - Short mid-phrase hesitation: 185ms
 * - Word-boundary (space): 220-325ms
 * - Punctuation (.,?): 380ms
 */
export function getCharTypingDelay(prompt: string, charIndex: number): number {
  const typedChar = prompt[charIndex] ?? "";
  if (typedChar === "." || typedChar === "," || typedChar === "?") {
    return 380;
  }
  if (typedChar === " ") {
    return 220 + ((charIndex * 19) % 105);
  }
  if (charIndex > 0 && charIndex % 11 === 0) {
    return 185;
  }
  return BASE_CHAR_CADENCE[charIndex % BASE_CHAR_CADENCE.length];
}

export type ProcessingStageId =
  | "understanding"
  | "identifying"
  | "structuring"
  | "preparing";

export function getStageDuration(
  stageId: ProcessingStageId,
  scenarioIndex: number,
): number {
  switch (stageId) {
    case "understanding":
      return 1350 + (scenarioIndex % 2) * 180;
    case "identifying":
      return 1400 + (scenarioIndex % 3) * 120;
    case "structuring":
      return 1550 + (scenarioIndex % 2) * 200;
    case "preparing":
      return 1150 + (scenarioIndex % 3) * 140;
  }
}

export interface ProcessingStageItem {
  id: ProcessingStageId;
  code: string;
  label: string;
}

export const PROCESSING_STAGES: readonly ProcessingStageItem[] = [
  { id: "understanding", code: "STAGE 01", label: "Understanding your goal" },
  { id: "identifying", code: "STAGE 02", label: "Identifying requirements" },
  { id: "structuring", code: "STAGE 03", label: "Structuring the prompt" },
  { id: "preparing", code: "STAGE 04", label: "Preparing your workflow" },
] as const;

const PHASE_ORDER: readonly DiscoveryPhase[] = [
  "typing",
  "understanding",
  "identifying",
  "structuring",
  "preparing",
  "completed",
  "resetting",
];

export function getProgressForPhase(
  phase: DiscoveryPhase,
  typedRatio: number,
): number {
  switch (phase) {
    case "typing":
      return Math.round(typedRatio * 14);
    case "understanding":
      return 34;
    case "identifying":
      return 58;
    case "structuring":
      return 80;
    case "preparing":
      return 94;
    case "completed":
      return 100;
    case "resetting":
      return 0;
  }
}

export function getStageStatus(
  stageId: ProcessingStageId,
  phase: DiscoveryPhase,
): "pending" | "active" | "done" {
  if (phase === "typing" || phase === "resetting") {
    return "pending";
  }
  if (phase === "completed") {
    return "done";
  }

  const stageIndex = PHASE_ORDER.indexOf(stageId);
  const currentIndex = PHASE_ORDER.indexOf(phase);

  if (currentIndex > stageIndex) return "done";
  if (currentIndex === stageIndex) return "active";
  return "pending";
}

interface UseHeroSimulationOptions {
  enabled: boolean;
  reducedMotion: boolean;
  paused: boolean;
}

interface HeroSimulationState {
  scenarioIndex: number;
  phase: DiscoveryPhase;
  charIndex: number;
}

function getInitialSimulationState(
  enabled: boolean,
  reducedMotion: boolean,
): HeroSimulationState {
  return {
    scenarioIndex: 0,
    phase: reducedMotion || !enabled ? "completed" : "typing",
    charIndex:
      reducedMotion || !enabled ? HERO_PROMPT_SCENARIOS[0].prompt.length : 0,
  };
}

function computeNextSimulationStep(current: HeroSimulationState): {
  delay: number;
  next: HeroSimulationState;
} {
  const scenario =
    HERO_PROMPT_SCENARIOS[current.scenarioIndex] ?? HERO_PROMPT_SCENARIOS[0];
  const fullPrompt = scenario.prompt;

  if (current.phase === "typing") {
    if (current.charIndex < fullPrompt.length) {
      return {
        delay: getCharTypingDelay(fullPrompt, current.charIndex),
        next: {
          ...current,
          charIndex: Math.min(current.charIndex + 1, fullPrompt.length),
        },
      };
    }
    return {
      delay: SIMULATION_TIMINGS.postTypingHoldMs,
      next: {
        ...current,
        phase: "understanding",
      },
    };
  }

  if (current.phase === "understanding") {
    return {
      delay: getStageDuration("understanding", current.scenarioIndex),
      next: { ...current, phase: "identifying" },
    };
  }

  if (current.phase === "identifying") {
    return {
      delay: getStageDuration("identifying", current.scenarioIndex),
      next: { ...current, phase: "structuring" },
    };
  }

  if (current.phase === "structuring") {
    return {
      delay: getStageDuration("structuring", current.scenarioIndex),
      next: { ...current, phase: "preparing" },
    };
  }

  if (current.phase === "preparing") {
    return {
      delay: getStageDuration("preparing", current.scenarioIndex),
      next: { ...current, phase: "completed" },
    };
  }

  if (current.phase === "completed") {
    return {
      delay: SIMULATION_TIMINGS.completedHoldMs,
      next: {
        ...current,
        phase: "resetting",
        charIndex: 0,
      },
    };
  }

  return {
    delay: SIMULATION_TIMINGS.resetPauseMs,
    next: {
      scenarioIndex: (current.scenarioIndex + 1) % HERO_PROMPT_SCENARIOS.length,
      phase: "typing",
      charIndex: 0,
    },
  };
}

export function useHeroSimulation({
  enabled,
  reducedMotion,
  paused,
}: UseHeroSimulationOptions) {
  const [state, setState] = useState<HeroSimulationState>(() =>
    getInitialSimulationState(enabled, reducedMotion),
  );

  const stateRef = useRef<HeroSimulationState>(state);
  const timerRef = useRef<number | null>(null);
  const runPolicyRef = useRef({ enabled, paused, reducedMotion });

  const clearScheduledTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleFrom = useCallback(
    (initialState: HeroSimulationState) => {
      const enqueue = (current: HeroSimulationState) => {
        clearScheduledTimer();
        const policy = runPolicyRef.current;
        if (!policy.enabled || policy.reducedMotion || policy.paused) {
          return;
        }

        const { delay, next } = computeNextSimulationStep(current);
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          if (
            !runPolicyRef.current.enabled ||
            runPolicyRef.current.reducedMotion ||
            runPolicyRef.current.paused
          ) {
            return;
          }
          stateRef.current = next;
          setState(next);
          enqueue(next);
        }, delay);
      };

      enqueue(initialState);
    },
    [clearScheduledTimer],
  );

  // Sync policy refs and schedule deterministically with a constant primitive dependency list.
  useEffect(() => {
    runPolicyRef.current = { enabled, paused, reducedMotion };
    if (!enabled || reducedMotion || paused) {
      clearScheduledTimer();
      return undefined;
    }

    scheduleFrom(stateRef.current);
    return clearScheduledTimer;
  }, [clearScheduledTimer, enabled, paused, reducedMotion, scheduleFrom]);

  const activeScenario =
    HERO_PROMPT_SCENARIOS[state.scenarioIndex] ?? HERO_PROMPT_SCENARIOS[0];

  const selectScenario = useCallback(
    (scenarioId: HeroPromptScenario["id"]) => {
      const idx = HERO_PROMPT_SCENARIOS.findIndex((s) => s.id === scenarioId);
      if (idx === -1) return;

      const nextState: HeroSimulationState = {
        scenarioIndex: idx,
        phase: reducedMotion || !enabled ? "completed" : "understanding",
        charIndex: HERO_PROMPT_SCENARIOS[idx].prompt.length,
      };
      stateRef.current = nextState;
      setState(nextState);

      if (enabled && !reducedMotion && !paused) {
        scheduleFrom(nextState);
      } else {
        clearScheduledTimer();
      }
    },
    [clearScheduledTimer, enabled, paused, reducedMotion, scheduleFrom],
  );

  const effectivePhase: DiscoveryPhase =
    reducedMotion || !enabled ? "completed" : state.phase;
  const typedPrompt =
    reducedMotion || !enabled
      ? activeScenario.prompt
      : activeScenario.prompt.slice(0, state.charIndex);
  const typedRatio =
    activeScenario.prompt.length > 0
      ? typedPrompt.length / activeScenario.prompt.length
      : 0;
  const progressPercent = getProgressForPhase(effectivePhase, typedRatio);

  return {
    scenario: activeScenario,
    scenarioIndex: state.scenarioIndex,
    phase: effectivePhase,
    typedPrompt,
    progressPercent,
    isTypingComplete: typedPrompt.length === activeScenario.prompt.length,
    selectScenario,
  };
}
