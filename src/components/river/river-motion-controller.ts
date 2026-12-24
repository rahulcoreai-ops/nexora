"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from "motion/react";
import {
  measureRiverDomLandmarks,
  type RiverDomMeasurements,
} from "@/components/river/river-landmarks";
import {
  DEFAULT_RIVER_LOADING_CONFIG,
  createRiverLoadingState,
  probeDomCriticalReadiness,
  stepRiverLoadingState,
  type RiverCriticalReadinessSignals,
  type RiverLifecycleStateId,
  type RiverLoadingState,
} from "@/components/river/river-loading-controller";
import {
  DEFAULT_RIVER_MOTION_CONFIG,
  createRiverMotionState,
  stepRiverMotionState,
  type RiverMotionState,
  type RiverMotionStateId,
} from "@/components/river/river-motion-state";
import {
  RIVER_PULSE_EVENT,
  type RiverPulseDetail,
} from "@/components/river/river-pulse";
import {
  clamp01,
  evaluateFieldProfile,
  normalizeLandmarks,
} from "@/components/river/river-spline";
import {
  resolveViewportTier,
  type RiverStageId,
  type RiverThemeMode,
  type RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface RiverSharedControllerSnapshot {
  scrollY: number;
  scrollProgress: number;
  velocityPxSec: number;
  activeStageId: RiverStageId;
  motionState: RiverMotionStateId;
  flowSpeedFactor: number;
  scrollFlowBias: number;
  ambientBreathFactor: number;
  simTimeSec: number;
  viewWidth: number;
  viewHeight: number;
  docHeight: number;
  tier: RiverViewportTier;
  themeMode: RiverThemeMode;
  prefersReducedMotion: boolean;
  isHidden: boolean;
  isBelowFooter: boolean;
  pointerFine: boolean;
  pointerActive: boolean;
  pointerX: number;
  pointerY: number;
  pointerNdcX: number;
  pointerNdcY: number;
  pointerVx: number;
  pointerVy: number;
  pointerWake: number;
  pulseStageId: RiverStageId | null;
  pulseIntensity: number;
  lifecycle: RiverLifecycleStateId;
  formationProgress: number;
  morphProgress: number;
  globeRotationRad: number;
  globePulseRad: number;
  webglReady: boolean;
  firstFrameRendered: boolean;
  measurements: RiverDomMeasurements;
  measurementsVersion: number;
}

export function readActiveThemeMode(): RiverThemeMode {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light") return "light";
  if (attr === "dark") return "dark";
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
}

export interface UseRiverMotionControllerOptions {
  startCompleted?: boolean;
  onStateChange?: (stateId: RiverMotionStateId) => void;
  onLifecycleChange?: (lifecycle: RiverLifecycleStateId) => void;
  onIntroComplete?: () => void;
  onThemeChange?: (mode: RiverThemeMode) => void;
  onScrollInvalidate?: () => void;
  onLandmarksChange?: (measurements: RiverDomMeasurements, tier: RiverViewportTier, themeMode: RiverThemeMode) => void;
}

/**
 * Shared imperative Motion scroll, landmark, pointer, visibility, and theme controller.
 * Exposes zero-allocation refs updated inside frame ticks with zero per-frame React setState.
 */
export function useRiverMotionController(
  options: UseRiverMotionControllerOptions = {},
) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 170,
    damping: 32,
    mass: 0.45,
  });

  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const initialDone = Boolean(options.startCompleted);
  const initialLifecycle: RiverLifecycleStateId = prefersReducedMotion
    ? "REDUCED_MOTION"
    : initialDone
      ? "RIVER_ACTIVE"
      : "BOOTSTRAP";
  const initialProgress = prefersReducedMotion || initialDone ? 1 : 0;

  const motionRef = useRef<RiverMotionState>(createRiverMotionState(0, 0, "hero"));
  const loadingRef = useRef<RiverLoadingState>(
    createRiverLoadingState({
      reducedMotion: prefersReducedMotion,
      startCompleted: initialDone,
    }),
  );
  const readinessCacheRef = useRef<RiverCriticalReadinessSignals>({
    isHydrated: false,
    domInteractive: false,
    heroMounted: false,
    navMounted: false,
    stylesApplied: false,
    webglReady: false,
    firstFrameRendered: false,
  });
  const stateRef = useRef<RiverSharedControllerSnapshot>({
    scrollY: 0,
    scrollProgress: 0,
    velocityPxSec: 0,
    activeStageId: "hero",
    motionState: prefersReducedMotion ? "REDUCED_MOTION" : "READING_IDLE",
    flowSpeedFactor: prefersReducedMotion ? 0 : 0.68,
    scrollFlowBias: 0,
    ambientBreathFactor: 1,
    simTimeSec: 0,
    viewWidth: 1440,
    viewHeight: 900,
    docHeight: 8200,
    tier: "desktop",
    themeMode: "dark",
    prefersReducedMotion,
    isHidden: false,
    isBelowFooter: false,
    pointerFine: false,
    pointerActive: false,
    pointerX: -1000,
    pointerY: -1000,
    pointerNdcX: 0,
    pointerNdcY: 0,
    pointerVx: 0,
    pointerVy: 0,
    pointerWake: 0,
    pointerTargetX: -1000,
    pointerTargetY: -1000,
    pulseStageId: null,
    pulseIntensity: 0,
    lifecycle: initialLifecycle,
    formationProgress: initialProgress,
    morphProgress: initialProgress,
    globeRotationRad: 0,
    globePulseRad: 0,
    webglReady: false,
    firstFrameRendered: initialDone,
    measurements: {
      bands: normalizeLandmarks(),
      footerStartNorm: 0.94,
      distributionBranchXs: null,
    },
    measurementsVersion: 0,
  } as RiverSharedControllerSnapshot & {
    pointerTargetX: number;
    pointerTargetY: number;
  });

  const pointerTargetRef = useRef({ x: -1000, y: -1000 });
  const loadingInitializedRef = useRef(false);
  const publishedStateRef = useRef<RiverMotionStateId>(
    prefersReducedMotion ? "REDUCED_MOTION" : "READING_IDLE",
  );
  const publishedLifecycleRef = useRef<RiverLifecycleStateId>(initialLifecycle);
  const completedPublishedRef = useRef<boolean>(initialDone);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const snap = stateRef.current;
    const currentScrollY = scrollY.get();
    snap.prefersReducedMotion = prefersReducedMotion;
    snap.scrollY = currentScrollY;
    snap.pointerFine =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    snap.themeMode = readActiveThemeMode();

    if (!loadingInitializedRef.current) {
      motionRef.current = createRiverMotionState(
        performance.now(),
        currentScrollY,
        "hero",
      );
      loadingRef.current = createRiverLoadingState({
        nowMs: performance.now(),
        reducedMotion: prefersReducedMotion,
        startCompleted: Boolean(optionsRef.current.startCompleted),
        initialScrollY: currentScrollY,
      });
      loadingInitializedRef.current = true;
    }
    readinessCacheRef.current = probeDomCriticalReadiness(
      snap.firstFrameRendered,
      snap.webglReady,
    );
    snap.lifecycle = loadingRef.current.lifecycle;
    snap.formationProgress = loadingRef.current.formationProgress;
    snap.morphProgress = loadingRef.current.morphProgress;
    snap.globeRotationRad = loadingRef.current.globeRotationRad;
    snap.globePulseRad = loadingRef.current.globePulseRad;
    if (publishedLifecycleRef.current !== loadingRef.current.lifecycle) {
      publishedLifecycleRef.current = loadingRef.current.lifecycle;
      optionsRef.current.onLifecycleChange?.(loadingRef.current.lifecycle);
    }

    const syncLandmarks = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const docH = Math.max(document.documentElement.scrollHeight, vh, 1);
      const tier = resolveViewportTier(vw);
      const measurements = measureRiverDomLandmarks(docH, vw, window.scrollY);

      snap.viewWidth = vw;
      snap.viewHeight = vh;
      snap.docHeight = docH;
      snap.tier = tier;
      snap.measurements = measurements;
      snap.measurementsVersion += 1;

      optionsRef.current.onLandmarksChange?.(
        measurements,
        tier,
        snap.themeMode,
      );
      if (prefersReducedMotion) {
        optionsRef.current.onScrollInvalidate?.();
      }
    };

    syncLandmarks();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncLandmarks)
        : null;
    resizeObserver?.observe(document.documentElement);
    window.addEventListener("resize", syncLandmarks, { passive: true });

    const themeObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
          const nextTheme = readActiveThemeMode();
          snap.themeMode = nextTheme;
          optionsRef.current.onThemeChange?.(nextTheme);
          optionsRef.current.onLandmarksChange?.(
            snap.measurements,
            snap.tier,
            nextTheme,
          );
          if (prefersReducedMotion) {
            optionsRef.current.onScrollInvalidate?.();
          }
        })
        : null;
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const handleRiverPulse = (event: Event) => {
      const detail = (event as CustomEvent<RiverPulseDetail>).detail;
      if (!detail || prefersReducedMotion) return;
      snap.pulseStageId = detail.stageId;
      snap.pulseIntensity = clamp01(detail.strength ?? 0.85);
    };
    window.addEventListener(RIVER_PULSE_EVENT, handleRiverPulse);

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const isMouseOrPen = e.pointerType === "mouse" || e.pointerType === "pen";
      if (!snap.pointerFine && !isMouseOrPen) return;
      if (isMouseOrPen && !snap.pointerFine) {
        snap.pointerFine = true;
      }
      pointerTargetRef.current.x = e.clientX;
      pointerTargetRef.current.y = e.clientY;
      snap.pointerActive = true;
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      pointerTargetRef.current.x = e.clientX;
      pointerTargetRef.current.y = e.clientY;
      if (e.pointerType === "mouse" || e.pointerType === "pen") {
        snap.pointerFine = true;
      }
      snap.pointerActive = true;
      snap.pointerWake = Math.max(snap.pointerWake, 0.52);
    };
    const handlePointerLeave = () => {
      snap.pointerActive = false;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("pointercancel", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);

    const handleVisibilityChange = () => {
      snap.isHidden = document.hidden;
      if (document.hidden) {
        if (publishedStateRef.current !== "TAB_HIDDEN") {
          publishedStateRef.current = "TAB_HIDDEN";
          snap.motionState = "TAB_HIDDEN";
          optionsRef.current.onStateChange?.("TAB_HIDDEN");
        }
      } else {
        motionRef.current.lastScrollActivityMs =
          performance.now() - DEFAULT_RIVER_MOTION_CONFIG.readingIdleDelayMs;
        optionsRef.current.onScrollInvalidate?.();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const unsubScroll = scrollY.on("change", (latest) => {
      snap.scrollY = latest;
      const maxScroll = Math.max(1, snap.docHeight - snap.viewHeight);
      snap.scrollProgress = clamp01(latest / maxScroll);
      const footerTopPx = snap.measurements.footerStartNorm * snap.docHeight;
      snap.isBelowFooter = latest >= footerTopPx + 12;
      optionsRef.current.onScrollInvalidate?.();
    });

    return () => {
      unsubScroll();
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      window.removeEventListener("resize", syncLandmarks);
      window.removeEventListener(RIVER_PULSE_EVENT, handleRiverPulse);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("pointercancel", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [prefersReducedMotion, scrollY]);

  /**
   * Advances shared Motion state, pointer smoothing, and pulse decay in place.
   * Safe to invoke once per frame inside R3F useFrame or rAF.
   */
  const stepFrame = useCallback(
    (nowMs: number, deltaSec: number): RiverSharedControllerSnapshot => {
      const snap = stateRef.current;
      const safeDt = Math.min(0.032, Math.max(0.0005, deltaSec));
      const currentY = scrollY.get();
      const currentVel = smoothVelocity.get();
      const docH = Math.max(snap.docHeight, snap.viewHeight, 1);
      const maxScroll = Math.max(1, docH - snap.viewHeight);

      snap.scrollY = currentY;
      snap.scrollProgress = clamp01(currentY / maxScroll);
      snap.velocityPxSec = currentVel;

      const footerTopPx = snap.measurements.footerStartNorm * docH;
      snap.isBelowFooter = currentY >= footerTopPx + 12;

      const midNorm = clamp01((currentY + snap.viewHeight * 0.45) / docH);
      const midProfile = evaluateFieldProfile(
        midNorm,
        snap.tier,
        snap.themeMode,
        snap.measurements.bands,
      );
      snap.activeStageId = midProfile.dominantStageId;

      const nextState = stepRiverMotionState(motionRef.current, {
        nowMs,
        dtSec: safeDt,
        scrollY: currentY,
        velocityPxSec: currentVel,
        dominantStageId: midProfile.dominantStageId,
        isHidden: typeof document !== "undefined" ? document.hidden : false,
        prefersReducedMotion,
      });

      snap.motionState = nextState;
      snap.flowSpeedFactor = motionRef.current.flowSpeedFactor;
      snap.scrollFlowBias = motionRef.current.scrollFlowBias;
      snap.ambientBreathFactor = motionRef.current.ambientBreathFactor;
      snap.simTimeSec = motionRef.current.simTimeSec;

      if (publishedStateRef.current !== nextState) {
        publishedStateRef.current = nextState;
        optionsRef.current.onStateChange?.(nextState);
      }

      const loadingState = loadingRef.current;
      if (loadingState.lifecycle !== "STATIC_FALLBACK") {
        if (!loadingState.criticalReadySeen) {
          readinessCacheRef.current = probeDomCriticalReadiness(
            snap.firstFrameRendered,
            snap.webglReady,
          );
        } else {
          readinessCacheRef.current.firstFrameRendered = snap.firstFrameRendered;
          readinessCacheRef.current.webglReady = snap.webglReady;
        }

        const nextLifecycle = stepRiverLoadingState(
          loadingState,
          {
            nowMs,
            dtSec: safeDt,
            signals: readinessCacheRef.current,
            scrollY: currentY,
            isHidden: snap.isHidden,
            prefersReducedMotion,
          },
          DEFAULT_RIVER_LOADING_CONFIG,
        );

        snap.lifecycle = nextLifecycle;
        snap.formationProgress = loadingState.formationProgress;
        snap.morphProgress = loadingState.morphProgress;
        snap.globeRotationRad = loadingState.globeRotationRad;
        snap.globePulseRad = loadingState.globePulseRad;

        if (publishedLifecycleRef.current !== nextLifecycle) {
          publishedLifecycleRef.current = nextLifecycle;
          optionsRef.current.onLifecycleChange?.(nextLifecycle);
        }
        if (nextLifecycle === "RIVER_ACTIVE" && !completedPublishedRef.current) {
          completedPublishedRef.current = true;
          optionsRef.current.onIntroComplete?.();
        }
      }

      // High-responsiveness pointer tracking with damped velocity & idle short-circuit
      if (snap.pointerFine && snap.pointerActive && !prefersReducedMotion) {
        const vw = Math.max(1, snap.viewWidth);
        const vh = Math.max(1, snap.viewHeight);
        const targetX = pointerTargetRef.current.x;
        const targetY = pointerTargetRef.current.y;
        if (snap.pointerX < -500) {
          snap.pointerX = targetX;
          snap.pointerY = targetY;
          snap.pointerVx = 0;
          snap.pointerVy = 0;
        } else {
          const prevX = snap.pointerX;
          const prevY = snap.pointerY;
          const posLerp = 1 - Math.exp(-safeDt * 38);
          snap.pointerX += (targetX - snap.pointerX) * posLerp;
          snap.pointerY += (targetY - snap.pointerY) * posLerp;
          const rawVx = Math.max(-1400, Math.min(1400, (snap.pointerX - prevX) / safeDt));
          const rawVy = Math.max(-1400, Math.min(1400, (snap.pointerY - prevY) / safeDt));
          const velLerp = 1 - Math.exp(-safeDt * 10.0);
          snap.pointerVx += (rawVx - snap.pointerVx) * velLerp;
          snap.pointerVy += (rawVy - snap.pointerVy) * velLerp;
        }
        snap.pointerNdcX = (snap.pointerX / vw) * 2 - 1;
        snap.pointerNdcY = -((snap.pointerY / vh) * 2 - 1);
        const speed = Math.hypot(snap.pointerVx, snap.pointerVy);
        const targetWake = Math.min(1, 0.34 + speed / 950);
        snap.pointerWake += (targetWake - snap.pointerWake) * (1 - Math.exp(-safeDt * 14.0));
      } else if (snap.pointerWake > 0 || Math.abs(snap.pointerVx) > 0.01 || Math.abs(snap.pointerVy) > 0.01) {
        const velDecay = Math.exp(-safeDt * 6.5);
        snap.pointerVx *= velDecay;
        snap.pointerVy *= velDecay;
        if (Math.hypot(snap.pointerVx, snap.pointerVy) < 0.05) {
          snap.pointerVx = 0;
          snap.pointerVy = 0;
        }
        snap.pointerWake *= Math.exp(-safeDt * 3.5);
        if (snap.pointerWake < 0.005) snap.pointerWake = 0;
      }

      if (snap.pulseIntensity > 0.005) {
        snap.pulseIntensity = Math.max(0, snap.pulseIntensity - safeDt * 0.95);
      } else {
        snap.pulseIntensity = 0;
      }

      return snap;
    }, [prefersReducedMotion, scrollY, smoothVelocity]);

  const markWebglReady = useCallback((ready = true) => {
    stateRef.current.webglReady = ready;
    readinessCacheRef.current.webglReady = ready;
  }, []);

  const markFirstFrameRendered = useCallback(() => {
    stateRef.current.firstFrameRendered = true;
    readinessCacheRef.current.firstFrameRendered = true;
  }, []);

  const markFallback = useCallback(
    (reason: string) => {
      const next = stepRiverLoadingState(loadingRef.current, {
        nowMs: typeof performance !== "undefined" ? performance.now() : 0,
        dtSec: 0.016,
        signals: readinessCacheRef.current,
        scrollY: stateRef.current.scrollY,
        isHidden: stateRef.current.isHidden,
        prefersReducedMotion,
        fallbackReason: reason,
      });
      stateRef.current.lifecycle = next;
      stateRef.current.morphProgress = 1;
      stateRef.current.formationProgress = 1;
      if (publishedLifecycleRef.current !== next) {
        publishedLifecycleRef.current = next;
        optionsRef.current.onLifecycleChange?.(next);
      }
    },
    [prefersReducedMotion],
  );

  return {
    stateRef,
    stepFrame,
    markWebglReady,
    markFirstFrameRendered,
    markFallback,
    prefersReducedMotion,
  };
}
