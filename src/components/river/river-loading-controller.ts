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
  morphScrollRangePx: number;
}

export const DEFAULT_RIVER_LOADING_CONFIG: RiverLoadingConfig = {
  formationDurationMs: 560,
  minGlobeHoldMs: 1050,
  maxReadyWaitMs: 2400,
  morphDurationMs: 1050,
  fastMorphDurationMs: 620,
  scrollBypassPx: 260,
  morphScrollRangePx: 680,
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
    "GLOBE_ACTIVE",
    "MORPHING_TO_RIVER",
    "RIVER_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  GLOBE_FORMING: [
    "GLOBE_ACTIVE",
    "READY_TO_MORPH",
    "MORPHING_TO_RIVER",
    "RIVER_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  GLOBE_ACTIVE: [
    "READY_TO_MORPH",
    "MORPHING_TO_RIVER",
    "RIVER_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  READY_TO_MORPH: [
    "MORPHING_TO_RIVER",
    "GLOBE_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  MORPHING_TO_RIVER: [
    "RIVER_ACTIVE",
    "GLOBE_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  RIVER_ACTIVE: [
    "MORPHING_TO_RIVER",
    "GLOBE_ACTIVE",
    "STATIC_FALLBACK",
    "REDUCED_MOTION",
  ],
  STATIC_FALLBACK: ["REDUCED_MOTION", "RIVER_ACTIVE"],
  REDUCED_MOTION: [
    "INITIALIZING",
    "GLOBE_ACTIVE",
    "MORPHING_TO_RIVER",
    "RIVER_ACTIVE",
    "STATIC_FALLBACK",
  ],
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
  initialScrollY?: number;
  fallbackReason?: string | null;
}

function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

const MORPH_START_DEADZONE_PX = 48;

export function computeScrollMorphTarget(
  scrollY: number,
  morphScrollRangePx: number = DEFAULT_RIVER_LOADING_CONFIG.morphScrollRangePx,
): number {
  const span = Math.max(1, morphScrollRangePx - MORPH_START_DEADZONE_PX);
  return clamp01((scrollY - MORPH_START_DEADZONE_PX) / span);
}

export function createRiverLoadingState(
  options: CreateRiverLoadingStateOptions = {},
): RiverLoadingState {
  const nowMs = options.nowMs ?? 0;
  const initialScrollY = Math.max(0, options.initialScrollY ?? 0);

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
    const restoredMorph =
      initialScrollY > 0
        ? computeScrollMorphTarget(initialScrollY)
        : 1;
    const lifecycle: RiverLifecycleStateId =
      restoredMorph >= 0.992
        ? "RIVER_ACTIVE"
        : restoredMorph <= 0.008
          ? "GLOBE_ACTIVE"
          : "MORPHING_TO_RIVER";
    return {
      lifecycle,
      stateEnteredMs: nowMs,
      formationElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.formationDurationMs,
      activeHoldElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.minGlobeHoldMs,
      morphElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs * restoredMorph,
      activeMorphDurationMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs,
      formationProgress: 1,
      morphProgress: restoredMorph,
      globeRotationRad: 0,
      globePulseRad: 0,
      firstFrameSeen: true,
      criticalReadySeen: true,
      fallbackReason: null,
    };
  }

  if (initialScrollY > MORPH_START_DEADZONE_PX) {
    const restoredMorph = computeScrollMorphTarget(initialScrollY);
    const lifecycle: RiverLifecycleStateId =
      restoredMorph >= 0.992 ? "RIVER_ACTIVE" : "MORPHING_TO_RIVER";
    return {
      lifecycle,
      stateEnteredMs: nowMs,
      formationElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.formationDurationMs,
      activeHoldElapsedMs: 0,
      morphElapsedMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs * restoredMorph,
      activeMorphDurationMs: DEFAULT_RIVER_LOADING_CONFIG.morphDurationMs,
      formationProgress: 1,
      morphProgress: restoredMorph,
      globeRotationRad: 0.42,
      globePulseRad: 0,
      firstFrameSeen: false,
      criticalReadySeen: false,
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
    formationProgress: 0.88,
    morphProgress: 0,
    globeRotationRad: 0.42,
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

  // Recover from REDUCED_MOTION -> scroll-derived state if preference is toggled off live
  if (state.lifecycle === "REDUCED_MOTION") {
    const targetMorph = computeScrollMorphTarget(
      scrollY,
      config.morphScrollRangePx,
    );
    state.formationProgress = 1;
    state.morphProgress = targetMorph;
    const recovered: RiverLifecycleStateId =
      targetMorph >= 0.998
        ? "RIVER_ACTIVE"
        : targetMorph <= 0.002
          ? "GLOBE_ACTIVE"
          : "MORPHING_TO_RIVER";
    transitionRiverLifecycle(state, recovered, nowMs);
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

  if (state.lifecycle === "STATIC_FALLBACK") {
    return state.lifecycle;
  }

  // Advance BOOTSTRAP -> INITIALIZING cleanly on mount
  if (state.lifecycle === "BOOTSTRAP" && signals.isHydrated) {
    transitionRiverLifecycle(state, "INITIALIZING", nowMs);
  }

  const morphRangePx = Math.max(1, config.morphScrollRangePx);
  const targetMorph = computeScrollMorphTarget(scrollY, morphRangePx);
  const userScrolledPastHero = scrollY >= config.scrollBypassPx;

  if (state.lifecycle === "INITIALIZING") {
    if (scrollY > 0 && signals.webglReady) {
      state.formationProgress = 1;
      state.morphProgress = targetMorph;
      state.firstFrameSeen = true;
      state.criticalReadySeen = true;
      const next: RiverLifecycleStateId =
        targetMorph >= 0.998 ? "RIVER_ACTIVE" : "MORPHING_TO_RIVER";
      transitionRiverLifecycle(state, next, nowMs);
      return state.lifecycle;
    }

    if (signals.webglReady) {
      state.formationProgress = Math.max(state.formationProgress, 0.88);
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
  const dtSec = dtMs / 1000;
  const readyNow = isCriticalReadinessSatisfied(signals);
  if (readyNow) {
    state.criticalReadySeen = true;
  }

  if (state.lifecycle === "GLOBE_FORMING") {
    if (userScrolledPastHero) {
      state.formationProgress = 1;
      state.morphProgress = targetMorph;
      const next: RiverLifecycleStateId =
        targetMorph >= 0.998 ? "RIVER_ACTIVE" : "MORPHING_TO_RIVER";
      transitionRiverLifecycle(state, next, nowMs);
      return state.lifecycle;
    }

    state.formationElapsedMs += dtMs;
    const linear = Math.min(
      1,
      state.formationElapsedMs / Math.max(1, config.formationDurationMs),
    );
    state.formationProgress = 0.88 + 0.12 * linear;
    state.globeRotationRad += dtSec * 0.56;
    state.globePulseRad += dtSec * 2.0;

    if (state.formationProgress >= 1) {
      state.formationProgress = 1;
      if (scrollY > 0) {
        const next: RiverLifecycleStateId =
          targetMorph >= 0.998 ? "RIVER_ACTIVE" : "MORPHING_TO_RIVER";
        transitionRiverLifecycle(state, next, nowMs);
      } else {
        transitionRiverLifecycle(state, "GLOBE_ACTIVE", nowMs);
      }
    }
    return state.lifecycle;
  }

  // Reversible scroll-driven Globe <-> River morph for GLOBE_ACTIVE, READY_TO_MORPH, MORPHING_TO_RIVER, RIVER_ACTIVE
  state.formationProgress = 1;
  const morphDtSec = Math.min(0.12, Math.max(0.0005, input.dtSec));
  const dampRate = targetMorph > state.morphProgress ? 9.5 : 8.8;
  const alpha = 1 - Math.exp(-morphDtSec * dampRate);
  state.morphProgress += (targetMorph - state.morphProgress) * alpha;
  if (Math.abs(targetMorph - state.morphProgress) < 0.008) {
    state.morphProgress = targetMorph;
  }

  if (state.morphProgress < 0.992) {
    const spinScale = 0.68 + 0.55 * state.morphProgress;
    state.globeRotationRad += dtSec * spinScale * (1 - state.morphProgress * 0.5);
    state.globePulseRad += dtSec * 2.25;
  }

  if (state.morphProgress <= 0.008 && targetMorph <= 0.008) {
    state.morphProgress = 0;
    if (state.lifecycle !== "GLOBE_ACTIVE") {
      transitionRiverLifecycle(state, "GLOBE_ACTIVE", nowMs);
    }
  } else if (state.morphProgress >= 0.992 && targetMorph >= 0.992) {
    state.morphProgress = 1;
    if (state.lifecycle !== "RIVER_ACTIVE") {
      transitionRiverLifecycle(state, "RIVER_ACTIVE", nowMs);
    }
  } else if (state.lifecycle !== "MORPHING_TO_RIVER") {
    transitionRiverLifecycle(state, "MORPHING_TO_RIVER", nowMs);
  }

  return state.lifecycle;
}
