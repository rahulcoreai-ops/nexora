"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { RiverOfIntelligenceCanvas } from "@/components/river/river-canvas";
import { RiverStaticFallback } from "@/components/river/river-fallback";
import { useRiverContext } from "@/components/river/river-provider";
import type { River3DQualityPreset } from "@/components/river/river-section-config";

const LazyRiverCanvas3D = dynamic(
  () => import("@/components/river/r3f/river-canvas-3d"),
  {
    ssr: false,
    loading: () => (
      <RiverStaticFallback
        mode="animated"
        motionState="READING_IDLE"
        engineLabel="pre-r3f-fallback"
      />
    ),
  },
);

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
 * Defers Three.js/R3F loading until post-Hero idle, avoids downloading 3D chunks under
 * prefers-reduced-motion, and falls back seamlessly to Canvas 2D if WebGL fails.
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
  const [readyFor3D, setReadyFor3D] = useState(!deferThreeLoad);
  const [fallback2D, setFallback2D] = useState(false);

  const requestedMode = mounted ? readRequestedEngineMode() : "auto";
  const resolvedQuality = mounted
    ? readRequestedQuality(riverCtx?.quality ?? initialQuality)
    : initialQuality;

  useEffect(() => {
    if (!mounted || prefersReducedMotion || requestedMode === "2d") {
      return;
    }

    let cancelled = false;
    if (!deferThreeLoad) {
      const immediate = window.setTimeout(() => {
        if (!cancelled) setReadyFor3D(true);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(immediate);
      };
    }

    const activate = () => {
      if (!cancelled) setReadyFor3D(true);
    };

    // Load R3F chunk immediately after initial Hero paint / browser idle
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(activate, { timeout: 140 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = window.setTimeout(activate, 32);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [deferThreeLoad, mounted, prefersReducedMotion, requestedMode]);

  const handleFallbackRequired = useCallback(() => {
    setFallback2D(true);
    riverCtx?.setBackend("canvas-2d-fallback");
  }, [riverCtx]);

  if (!mounted) {
    return null;
  }

  // Under prefers-reduced-motion, keep lightweight static fallback without downloading Three.js
  if (prefersReducedMotion && requestedMode !== "3d") {
    return (
      <RiverStaticFallback
        mode="reduced-static"
        motionState="REDUCED_MOTION"
        engineLabel="reduced-static"
      />
    );
  }

  // Explicit Canvas 2D fallback (WebGL unavailable/context lost or ?river=2d benchmark parity)
  if (fallback2D || requestedMode === "2d") {
    return <RiverOfIntelligenceCanvas />;
  }

  // Immediate lightweight backdrop while R3F chunk loads asynchronously post-LCP
  if (!readyFor3D) {
    return (
      <RiverStaticFallback
        mode="animated"
        motionState="READING_IDLE"
        engineLabel="pre-r3f-fallback"
      />
    );
  }

  return (
    <LazyRiverCanvas3D
      initialQuality={resolvedQuality}
      startCompleted={riverCtx?.introCompleted ?? false}
      onIntroComplete={riverCtx?.markIntroCompleted}
      onFallbackRequired={handleFallbackRequired}
    />
  );
}
