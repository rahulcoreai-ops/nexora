"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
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
  DEFAULT_RIVER_MOTION_CONFIG,
  createRiverMotionState,
  stepRiverMotionState,
  type RiverMotionState,
  type RiverMotionStateId,
} from "@/components/river/river-motion-state";
import { RiverParticleEngine } from "@/components/river/river-particle-engine";
import {
  createRiverParticlePool,
  type RiverParticlePool,
} from "@/components/river/river-particle-pool";
import {
  createPointerFieldState,
  stepPointerField,
  type PointerFieldState,
} from "@/components/river/river-pointer-field";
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
} from "@/components/river/river-stage-config";
import { RiverThemeAtlasCache } from "@/components/river/river-theme-atlas";

function readActiveThemeMode(): RiverThemeMode {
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

const emptySubscribe = () => () => {};

const subscribeReducedMotionMedia = (cb: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getReducedMotionSnapshot = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export function RiverOfIntelligenceCanvas() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hookReducedMotion = Boolean(useReducedMotion());
  const mediaReducedMotion = useSyncExternalStore(
    subscribeReducedMotionMedia,
    getReducedMotionSnapshot,
    () => false,
  );
  const prefersReducedMotion = hookReducedMotion || mediaReducedMotion;

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 170,
    damping: 32,
    mass: 0.45,
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atlasCacheRef = useRef<RiverThemeAtlasCache | null>(null);
  const poolRef = useRef<RiverParticlePool | null>(null);
  const engineRef = useRef<RiverParticleEngine | null>(null);
  const pointerRef = useRef<PointerFieldState>(createPointerFieldState());
  const motionRef = useRef<RiverMotionState>(createRiverMotionState());
  const publishedStateRef = useRef<RiverMotionStateId>("READING_IDLE");
  const measurementsRef = useRef<RiverDomMeasurements>({
    bands: normalizeLandmarks(),
    footerStartNorm: 0.94,
    distributionBranchXs: null,
  });
  const docHeightRef = useRef<number>(1);
  const viewWidthRef = useRef<number>(1440);
  const viewHeightRef = useRef<number>(900);
  const pulseRef = useRef<{
    stageId: RiverStageId | null;
    intensity: number;
  }>({ stageId: null, intensity: 0 });

  const renderFrame = useCallback(
    (
      timeSec: number,
      velocityPxSec: number,
      flowSpeedFactor: number,
      ambientBreathFactor: number,
      isStaticMode: boolean,
    ) => {
      const canvas = canvasRef.current;
      if (!canvas || typeof window === "undefined") return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const viewWidth = viewWidthRef.current;
      const viewHeight = viewHeightRef.current;
      const docHeight = Math.max(docHeightRef.current, viewHeight, 1);
      const currentScrollY = scrollY.get();
      const themeMode = readActiveThemeMode();

      if (!atlasCacheRef.current) {
        atlasCacheRef.current = new RiverThemeAtlasCache();
      }
      if (!poolRef.current) {
        poolRef.current = createRiverParticlePool();
      }
      if (!engineRef.current) {
        engineRef.current = new RiverParticleEngine();
      }

      const atlas = atlasCacheRef.current.getAtlas(
        themeMode,
        document.documentElement,
      );

      engineRef.current.render(
        ctx,
        poolRef.current,
        atlas,
        pointerRef.current,
        measurementsRef.current,
        {
          viewWidth,
          viewHeight,
          docHeight,
          scrollY: currentScrollY,
          velocityPxSec,
          flowSpeedFactor,
          ambientBreathFactor,
          timeSec,
          tier: resolveViewportTier(viewWidth),
          themeMode,
          isStaticMode,
          pulseStageId: pulseRef.current.stageId,
          pulseIntensity: pulseRef.current.intensity,
        },
      );
    },
    [scrollY],
  );

  useEffect(() => {
    if (!mounted || typeof window === "undefined") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    pointerRef.current.finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const initNow = performance.now();
    motionRef.current = createRiverMotionState(initNow, scrollY.get(), "hero");

    const syncStateAttr = (nextState: RiverMotionStateId) => {
      if (publishedStateRef.current !== nextState) {
        publishedStateRef.current = nextState;
        canvas.setAttribute("data-motion-state", nextState);
      }
    };
    syncStateAttr(prefersReducedMotion ? "REDUCED_MOTION" : "READING_IDLE");

    let rafId: number | null = null;
    let lastTs = initNow;
    let lastExtendedRenderMs = initNow;

    const isBelowActiveRiver = (currentScrollY: number): boolean => {
      const docH = Math.max(docHeightRef.current, viewHeightRef.current, 1);
      const footerTopPx = measurementsRef.current.footerStartNorm * docH;
      return currentScrollY >= footerTopPx + 12;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const advanceAndDraw = (now: number) => {
      rafId = null;
      if (document.hidden || prefersReducedMotion) {
        syncStateAttr(prefersReducedMotion ? "REDUCED_MOTION" : "TAB_HIDDEN");
        return;
      }

      const currentScrollY = scrollY.get();
      if (isBelowActiveRiver(currentScrollY)) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, viewWidthRef.current, viewHeightRef.current);
        return;
      }

      const dtSec = Math.min(0.032, Math.max(0.0005, (now - lastTs) / 1000));
      lastTs = now;

      const docH = Math.max(docHeightRef.current, viewHeightRef.current, 1);
      const tier = resolveViewportTier(viewWidthRef.current);
      const themeMode = readActiveThemeMode();
      const midViewNorm = clamp01(
        (currentScrollY + viewHeightRef.current * 0.45) / docH,
      );
      const midProfile = evaluateFieldProfile(
        midViewNorm,
        tier,
        themeMode,
        measurementsRef.current.bands,
      );

      const velocityPxSec = smoothVelocity.get();
      const nextMotionState = stepRiverMotionState(motionRef.current, {
        nowMs: now,
        dtSec,
        scrollY: currentScrollY,
        velocityPxSec,
        dominantStageId: midProfile.dominantStageId,
        isHidden: document.hidden,
        prefersReducedMotion,
      });
      syncStateAttr(nextMotionState);

      stepPointerField(pointerRef.current, dtSec);

      if (pulseRef.current.intensity > 0.005) {
        pulseRef.current.intensity = Math.max(
          0,
          pulseRef.current.intensity - dtSec * 0.95,
        );
      }

      if (!poolRef.current) {
        poolRef.current = createRiverParticlePool();
      }
      if (!engineRef.current) {
        engineRef.current = new RiverParticleEngine();
      }

      engineRef.current.stepParticles(
        poolRef.current,
        tier,
        dtSec,
        motionRef.current.flowSpeedFactor,
        motionRef.current.scrollFlowBias,
      );

      // In EXTENDED_IDLE, gently pace canvas repaints (~20Hz) while keeping movement continuous
      if (
        nextMotionState !== "EXTENDED_IDLE" ||
        now - lastExtendedRenderMs >= 48
      ) {
        lastExtendedRenderMs = now;
        renderFrame(
          motionRef.current.simTimeSec,
          velocityPxSec,
          motionRef.current.flowSpeedFactor,
          motionRef.current.ambientBreathFactor,
          false,
        );
      }
      rafId = window.requestAnimationFrame(advanceAndDraw);
    };

    const startLoopIfEligible = () => {
      if (
        prefersReducedMotion ||
        document.hidden ||
        rafId !== null ||
        isBelowActiveRiver(scrollY.get())
      ) {
        return;
      }
      lastTs = performance.now();
      rafId = window.requestAnimationFrame(advanceAndDraw);
    };

    const syncMetrics = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tier = resolveViewportTier(vw);
      const dpr = tier === "mobile" ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const docH = Math.max(document.documentElement.scrollHeight, vh, 1);

      viewWidthRef.current = vw;
      viewHeightRef.current = vh;
      docHeightRef.current = docH;
      measurementsRef.current = measureRiverDomLandmarks(
        docH,
        vw,
        window.scrollY,
      );

      canvas.width = Math.max(1, Math.floor(vw * dpr));
      canvas.height = Math.max(1, Math.floor(vh * dpr));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (prefersReducedMotion) {
        renderFrame(0, 0, 0, 1, true);
      } else {
        startLoopIfEligible();
      }
    };

    syncMetrics();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncMetrics())
        : null;
    resizeObserver?.observe(document.documentElement);
    window.addEventListener("resize", syncMetrics, { passive: true });

    const themeObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            atlasCacheRef.current?.invalidate();
            if (prefersReducedMotion) {
              renderFrame(0, 0, 0, 1, true);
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
      pulseRef.current = {
        stageId: detail.stageId,
        intensity: clamp01(detail.strength ?? 0.85),
      };
    };
    window.addEventListener(RIVER_PULSE_EVENT, handleRiverPulse);

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerRef.current.finePointer || prefersReducedMotion) return;
      pointerRef.current.targetX = e.clientX;
      pointerRef.current.targetY = e.clientY;
      pointerRef.current.active = true;
    };
    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
        syncStateAttr("TAB_HIDDEN");
      } else {
        motionRef.current.lastScrollActivityMs =
          performance.now() - DEFAULT_RIVER_MOTION_CONFIG.readingIdleDelayMs;
        startLoopIfEligible();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const unsubscribeScroll = scrollY.on("change", (latest) => {
      if (prefersReducedMotion) {
        renderFrame(0, 0, 0, 1, true);
      } else if (!isBelowActiveRiver(latest)) {
        startLoopIfEligible();
      }
    });

    if (prefersReducedMotion) {
      renderFrame(0, 0, 0, 1, true);
    } else {
      startLoopIfEligible();
    }

    return () => {
      stopLoop();
      unsubscribeScroll();
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      window.removeEventListener("resize", syncMetrics);
      window.removeEventListener(RIVER_PULSE_EVENT, handleRiverPulse);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [mounted, prefersReducedMotion, renderFrame, scrollY, smoothVelocity]);

  if (!mounted) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      data-testid="river-of-intelligence-canvas"
      data-river-engine="canvas-2d"
      data-river-mode={prefersReducedMotion ? "reduced-static" : "animated"}
      data-motion-state={prefersReducedMotion ? "REDUCED_MOTION" : "READING_IDLE"}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full will-change-transform [contain:strict]"
    />
  );
}
