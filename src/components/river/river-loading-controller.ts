export type RiverLifecycleStateId =
  | "BOOTSTRAP"
  | "INITIALIZING"
  | "GLOBE_FORMING"
  | "GLOBE_ACTIVE"
  | "READY_TO_MORPH"
  | "MORPHING_TO_RIVER"
  | "RIVER_ACTIVE"
  | "STATIC_FALLBACK"
  | "REDUCED_MOTION";

export interface RiverCriticalReadinessSignals {
  isHydrated: boolean;
  domInteractive: boolean;
  heroMounted: boolean;
  navMounted: boolean;
  stylesApplied: boolean;
  webglReady: boolean;
  firstFrameRendered: boolean;
}

export interface RiverLoadingConfig {
  formationDurationMs: number;
  minGlobeHoldMs: number;
  maxReadyWaitMs: number;
  morphDurationMs: number;
  fastMorphDurationMs: number;
  scrollBypassPx: number;
}

export const DEFAULT_RIVER_LOADING_CONFIG: RiverLoadingConfig = {
  formationDurationMs: 520,
  minGlobeHoldMs: 360,
  maxReadyWaitMs: 2200,
  morphDurationMs: 1150,
  fastMorphDurationMs: 650,
  scrollBypassPx: 260,
};

export interface RiverLoadingState {
  lifecycle: RiverLifecycleStateId;
  stateEnteredMs: number;
  formationElapsedMs: number;
  activeHoldElapsedMs: number;
  morphElapsedMs: number;
  activeMorphDurationMs: number;
  formationProgress: number;
  morphProgress: number;
  globeRotationRad: number;
  globePulseRad: number;
  firstFrameSeen: boolean;
  criticalReadySeen: boolean;
  fallbackReason: string | null;
}

const VALID_TRANSITIONS: Record<
  RiverLifecycleStateId,
  readonly RiverLifecycleStateId[]
> = {
  BOOTSTRAP: ["INITIALIZING", "RIVER_ACTIVE", "STATIC_FALLBACK", "REDUCED_MOTION"],
  INITIALIZING: [
    "GLOBE_FORMING",
    "RIVER_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  GLOBE_FORMING: [
    "GLOBE_ACTIVE",
    "READY_TO_MORPH",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  GLOBE_ACTIVE: ["READY_TO_MORPH", "STATIC_FALLBACK", "REDUCED_MOTION"],
  READY_TO_MORPH: ["MORPHING_TO_RIVER", "STATIC_FALLBACK", "REDUCED_MOTION"],
  MORPHING_TO_RIVER: ["RIVER_ACTIVE", "STATIC_FALLBACK", "REDUCED_MOTION"],
  RIVER_ACTIVE: ["STATIC_FALLBACK", "REDUCED_MOTION"],
  STATIC_FALLBACK: ["REDUCED_MOTION", "RIVER_ACTIVE"],
  REDUCED_MOTION: ["INITIALIZING", "RIVER_ACTIVE", "STATIC_FALLBACK"],
};

export function isValidLifecycleTransition(
  from: RiverLifecycleStateId,
  to: RiverLifecycleStateId,
): boolean {
  if (from === to) return true;
  return VALID_TRANSITIONS[from].includes(to);
}

export function transitionRiverLifecycle(
  state: RiverLoadingState,
  next: RiverLifecycleStateId,
  nowMs: number,
): boolean {
  if (state.lifecycle === next) return false;
  if (!isValidLifecycleTransition(state.lifecycle, next)) {
    return false;
  }
  state.lifecycle = next;
  state.stateEnteredMs = nowMs;
  return true;
}

export function isCriticalReadinessSatisfied(
  signals: RiverCriticalReadinessSignals,
): boolean {
  return (
    signals.isHydrated &&
    signals.domInteractive &&
    signals.heroMounted &&
    signals.navMounted &&
    signals.stylesApplied &&
    signals.webglReady &&
    signals.firstFrameRendered
  );
}

/** Reads lightweight critical DOM readiness indicators without mutating layout. */
export function probeDomCriticalReadiness(
  firstFrameRendered: boolean,
  webglReady: boolean,
): RiverCriticalReadinessSignals {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return {
      isHydrated: false,
      domInteractive: false,
      heroMounted: false,
      navMounted: false,
      stylesApplied: false,
      webglReady: false,
      firstFrameRendered: false,
    };
  }

  const heroEl = document.querySelector("#top");
  const navEl = document.querySelector("header, nav");
  const heroRect = heroEl?.getBoundingClientRect();
  const navRect = navEl?.getBoundingClientRect();
  const accentVal = getComputedStyle(document.documentElement)
    .getPropertyValue("--nx-accent")
    .trim();

  return {
    isHydrated: true,
    domInteractive: document.readyState !== "loading",
    heroMounted: Boolean(heroRect && heroRect.height > 0),
    navMounted: Boolean(navRect && navRect.height > 0),
    stylesApplied: accentVal.length > 0 || document.styleSheets.length > 0,
    webglReady,
    firstFrameRendered,
  };
}

export interface CreateRiverLoadingStateOptions {
  nowMs?: number;
  reducedMotion?: boolean;
  startCompleted?: boolean;
  fallbackReason?: string | null;
}

export function createRiverLoadingState(
  options: CreateRiverLoadingStateOptions = {},
): RiverLoadingState {
  const nowMs = options.nowMs ?? 0;

  if (options.reducedMotion) {
    return {
      lifecycle: "REDUCED_MOTION",
      stateEnteredMs: nowMs,
      formationElapsedMs: 1,
      activeHoldElapsedMs: 0,
      morphElapsedMs: 1,
      activeMorphDurationMs: 1,
      formationProgress: 1,
      morphProgress: 1,
      globeRotationRad: 0,
      globePulseRad: 0,
      firstFrameSeen: false,
      criticalReadySeen: true,
      fallbackReason: null,
    };
  }

  if (options.fallbackReason) {
    return {
      lifecycle: "STATIC_FALLBACK",
      stateEnteredMs: nowMs,
      formationElapsedMs: 1,
      activeHoldElapsedMs: 0,
      morphElapsedMs: 1,
      activeMorphDurationMs: 1,
      formationProgress: 1,
      morphProgress: 1,
      globeRotationRad: 0,
      globePulseRad: 0,
      firstFrameSeen: false,
      criticalReadySeen: true,
      fallbackReason: options.fallbackReason,
    };
  }

  if (options.startCompleted) {
    return {
      lifecycle: "RIVER_ACTIVE",
      stateEnteredMs: nowMs,
      formationElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.formationDurationMs,
      activeHoldElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.minGlobeHoldMs,
      morphElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs,
      activeMorphDurationMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs,
      formationProgress: 1,
      morphProgress: 1,
      globeRotationRad: 0,
      globePulseRad: 0,
      firstFrameSeen: true,
      criticalReadySeen: true,
      fallbackReason: null,
    };
  }

  return {
    lifecycle: "BOOTSTRAP",
    stateEnteredMs: nowMs,
    formationElapsedMs: 0,
    activeHoldElapsedMs: 0,
    morphElapsedMs: 0,
    activeMorphDurationMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs,
    formationProgress: 0,
    morphProgress: 0,
    globeRotationRad: 0,
    globePulseRad: 0,
    firstFrameSeen: false,
    criticalReadySeen: false,
    fallbackReason: null,
  };
}

export interface StepRiverLoadingInput {
  nowMs: number;
  dtSec: number;
  signals: RiverCriticalReadinessSignals;
  scrollY: number;
  isHidden: boolean;
  prefersReducedMotion: boolean;
  fallbackReason?: string | null;
}

/**
 * Advances the deterministic Globe -> River loading lifecycle once per frame.
 * Zero allocations; freezes timers cleanly while hidden and prevents scroll traps.
 */
export function stepRiverLoadingState(
  state: RiverLoadingState,
  input: StepRiverLoadingInput,
  config: RiverLoadingConfig = DEFAULT_RIVER_LOADING_CONFIG,
): RiverLifecycleStateId {
  const { nowMs, signals, scrollY, isHidden, prefersReducedMotion, fallbackReason } =
    input;

  if (prefersReducedMotion) {
    if (state.lifecycle !== "REDUCED_MOTION") {
      transitionRiverLifecycle(state, "REDUCED_MOTION", nowMs);
    }
    state.formationProgress = 1;
    state.morphProgress = 1;
    return state.lifecycle;
  }

  // Recover from REDUCED_MOTION -> RIVER_ACTIVE if preference is toggled off live
  if (state.lifecycle === "REDUCED_MOTION") {
    transitionRiverLifecycle(state, "RIVER_ACTIVE", nowMs);
    state.formationProgress = 1;
    state.morphProgress = 1;
    return state.lifecycle;
  }

  if (fallbackReason) {
    state.fallbackReason = fallbackReason;
    if (state.lifecycle !== "STATIC_FALLBACK") {
      transitionRiverLifecycle(state, "STATIC_FALLBACK", nowMs);
    }
    state.formationProgress = 1;
    state.morphProgress = 1;
    return state.lifecycle;
  }

  if (state.lifecycle === "RIVER_ACTIVE" || state.lifecycle === "STATIC_FALLBACK") {
    return state.lifecycle;
  }

  // Advance BOOTSTRAP -> INITIALIZING cleanly on mount
  if (state.lifecycle === "BOOTSTRAP" && signals.isHydrated) {
    transitionRiverLifecycle(state, "INITIALIZING", nowMs);
  }

  // If user arrives pre-scrolled past Hero or scrolls rapidly during init, skip straight to River
  const userScrolledPastHero = scrollY >= config.scrollBypassPx;

  if (state.lifecycle === "INITIALIZING") {
    if (userScrolledPastHero && signals.webglReady) {
      transitionRiverLifecycle(state, "RIVER_ACTIVE", nowMs);
      state.formationProgress = 1;
      state.morphProgress = 1;
      state.firstFrameSeen = true;
      state.criticalReadySeen = true;
      return state.lifecycle;
    }

    if (signals.webglReady) {
      transitionRiverLifecycle(state, "GLOBE_FORMING", nowMs);
    }
    return state.lifecycle;
  }

  if (signals.firstFrameRendered) {
    state.firstFrameSeen = true;
  }

  if (isHidden) {
    return state.lifecycle;
  }

  const dtMs = Math.min(40, Math.max(0.5, input.dtSec * 1000));
  const readyNow = isCriticalReadinessSatisfied(signals);
  if (readyNow) {
    state.criticalReadySeen = true;
  }

  if (state.lifecycle === "GLOBE_FORMING") {
    state.formationElapsedMs += dtMs * (userScrolledPastHero ? 2.2 : 1);
    state.formationProgress = Math.min(
      1,
      state.formationElapsedMs / Math.max(1, config.formationDurationMs),
    );
    state.globeRotationRad += (dtMs / 1000) * 0.28;
    state.globePulseRad = (state.globePulseRad + (dtMs / 1000) * 1.45) % (Math.PI * 2);

    if (state.formationProgress >= 1) {
      if (state.criticalReadySeen && userScrolledPastHero) {
        state.activeMorphDurationMs = config.fastMorphDurationMs;
        transitionRiverLifecycle(state, "READY_TO_MORPH", nowMs);
      } else {
        transitionRiverLifecycle(state, "GLOBE_ACTIVE", nowMs);
      }
    }
    return state.lifecycle;
  }

  if (state.lifecycle === "GLOBE_ACTIVE") {
    state.activeHoldElapsedMs += dtMs;
    state.globeRotationRad += (dtMs / 1000) * 0.34;
    state.globePulseRad = (state.globePulseRad + (dtMs / 1000) * 1.65) % (Math.PI * 2);

    const minHoldMet = state.activeHoldElapsedMs >= config.minGlobeHoldMs;
    const waitTimedOut = state.activeHoldElapsedMs >= config.maxReadyWaitMs;

    if (
      (state.criticalReadySeen && (minHoldMet || userScrolledPastHero)) ||
      waitTimedOut
    ) {
      state.activeMorphDurationMs = userScrolledPastHero
        ? config.fastMorphDurationMs
        : config.morphDurationMs;
      transitionRiverLifecycle(state, "READY_TO_MORPH", nowMs);
    }
    return state.lifecycle;
  }

  if (state.lifecycle === "READY_TO_MORPH") {
    state.globeRotationRad += (dtMs / 1000) * 0.38;
    transitionRiverLifecycle(state, "MORPHING_TO_RIVER", nowMs);
    return state.lifecycle;
  }

  if (state.lifecycle === "MORPHING_TO_RIVER") {
    if (userScrolledPastHero && state.activeMorphDurationMs > config.fastMorphDurationMs) {
      const ratio = state.morphProgress;
      state.activeMorphDurationMs = config.fastMorphDurationMs;
      state.morphElapsedMs = ratio * state.activeMorphDurationMs;
    }

    state.morphElapsedMs += dtMs;
    state.morphProgress = Math.min(
      1,
      state.morphElapsedMs / Math.max(1, state.activeMorphDurationMs),
    );
    state.globeRotationRad += (dtMs / 1000) * (0.38 + 0.55 * (1 - state.morphProgress));
    state.globePulseRad = (state.globePulseRad + (dtMs / 1000) * 1.9) % (Math.PI * 2);

    if (state.morphProgress >= 1) {
      transitionRiverLifecycle(state, "RIVER_ACTIVE", nowMs);
      state.morphProgress = 1;
    }
    return state.lifecycle;
  }

  return state.lifecycle;
}
