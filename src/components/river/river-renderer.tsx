"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import { useReducedMotion } from "motion/react";
import type { RiverCanvas3DProps } from "@/components/river/r3f/river-canvas-3d";
import { RiverOfIntelligenceCanvas } from "@/components/river/river-canvas";
import { RiverStaticFallback } from "@/components/river/river-fallback";
import { useRiverContext } from "@/components/river/river-provider";
import type { River3DQualityPreset } from "@/components/river/river-section-config";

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

function readRequestedEngineMode(): "auto" | "2d" | "3d" {
  if (typeof window === "undefined") return "auto";
  const params = new URLSearchParams(window.location.search);
  const val = params.get("river");
  if (val === "2d") return "2d";
  if (val === "3d") return "3d";
  return "auto";
}

function readRequestedQuality(
  fallback: River3DQualityPreset["id"],
): River3DQualityPreset["id"] {
  if (typeof window === "undefined") return fallback;
  const val = new URLSearchParams(window.location.search).get("riverQuality");
  if (val === "low" || val === "medium" || val === "high") return val;
  return fallback;
}

export interface RiverRendererProps {
  initialQuality?: River3DQualityPreset["id"];
  /** Defers downloading Three/R3F chunks until after Hero initial paint to protect LCP. */
  deferThreeLoad?: boolean;
}

/**
 * Single production River entry point mounted in HomePage.
 * Renders an immediate SSR-safe static SVG Particle Globe at initial paint,
 * defers Three.js/R3F loading until post-Hero idle, swaps testId atomically on mount,
 * and cross-dissolves only once the real WebGL Globe has rendered visible frames.
 */
export function RiverRenderer({
  initialQuality = "high",
  deferThreeLoad = true,
}: RiverRendererProps) {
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

  const riverCtx = useRiverContext();
  const [LoadedCanvas3D, setLoadedCanvas3D] =
    useState<ComponentType<RiverCanvas3DProps> | null>(null);
  const [fallback2D, setFallback2D] = useState(false);
  const [webglVisible, setWebglVisible] = useState(false);
  const [bootstrapDismissed, setBootstrapDismissed] = useState(false);
  const dismissTimerRef = useRef<number | null>(null);

  const requestedMode = mounted ? readRequestedEngineMode() : "auto";
  const resolvedQuality = mounted
    ? readRequestedQuality(riverCtx?.quality ?? initialQuality)
    : initialQuality;
  const introAlreadyDone = riverCtx?.introCompleted ?? false;

  useEffect(() => {
    if (!mounted || prefersReducedMotion || requestedMode === "2d" || fallback2D) {
      return;
    }

    let cancelled = false;
    const loadThreeEngine = () => {
      void import("@/components/river/r3f/river-canvas-3d").then((mod) => {
        if (!cancelled) {
          setLoadedCanvas3D(() => mod.default);
        }
      });
    };

    if (!deferThreeLoad) {
      const immediate = window.setTimeout(loadThreeEngine, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(immediate);
      };
    }

    // Load R3F chunk immediately after initial Hero paint / browser idle
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(loadThreeEngine, { timeout: 140 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = window.setTimeout(loadThreeEngine, 32);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [deferThreeLoad, fallback2D, mounted, prefersReducedMotion, requestedMode]);

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
    };
  }, []);

  const handleFirstVisibleFrame = useCallback(() => {
    setWebglVisible(true);
    if (dismissTimerRef.current === null && typeof window !== "undefined") {
      dismissTimerRef.current = window.setTimeout(() => {
        setBootstrapDismissed(true);
        dismissTimerRef.current = null;
      }, 320);
    }
  }, []);

  const handleFallbackRequired = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    setFallback2D(true);
    setBootstrapDismissed(true);
    riverCtx?.setBackend("canvas-2d-fallback");
  }, [riverCtx]);

  // SSR + initial hydration frame: ALWAYS render the lightweight SVG Globe bootstrap (never null)
  if (!mounted) {
    return (
      <RiverStaticFallback
        variant="globe-bootstrap"
        mode="animated"
        motionState="READING_IDLE"
        lifecycle="BOOTSTRAP"
        engineLabel="ssr-globe-bootstrap"
        exposeTestId
      />
    );
  }

  // Under prefers-reduced-motion, keep lightweight static River fallback without downloading Three.js
  if (prefersReducedMotion && requestedMode !== "3d") {
    return (
      <RiverStaticFallback
        variant="river-static"
        mode="reduced-static"
        motionState="REDUCED_MOTION"
        lifecycle="REDUCED_MOTION"
        engineLabel="reduced-static"
        exposeTestId
      />
    );
  }

  // Explicit Canvas 2D fallback (WebGL unavailable/context lost or ?river=2d benchmark parity)
  if (fallback2D || requestedMode === "2d") {
    return <RiverOfIntelligenceCanvas />;
  }

  const showBootstrapOverlay = !bootstrapDismissed;

  return (
    <>
      {LoadedCanvas3D ? (
        <LoadedCanvas3D
          initialQuality={resolvedQuality}
          startCompleted={introAlreadyDone}
          onIntroComplete={riverCtx?.markIntroCompleted}
          onFirstVisibleFrame={handleFirstVisibleFrame}
          onFallbackRequired={handleFallbackRequired}
        />
      ) : null}

      {showBootstrapOverlay ? (
        <RiverStaticFallback
          variant={introAlreadyDone ? "river-static" : "globe-bootstrap"}
          mode="animated"
          motionState="READING_IDLE"
          lifecycle={introAlreadyDone ? "RIVER_ACTIVE" : "BOOTSTRAP"}
          engineLabel={
            introAlreadyDone ? "spa-river-bootstrap" : "ssr-globe-bootstrap"
          }
          exposeTestId={!LoadedCanvas3D}
          fadingOut={webglVisible}
        />
      ) : null}
    </>
  );
}
