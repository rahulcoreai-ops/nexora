"use client";

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { RiverScene3D } from "@/components/river/r3f/river-scene-3d";
import {
  readActiveThemeMode,
  useRiverMotionController,
} from "@/components/river/river-motion-controller";
import type { RiverLifecycleStateId } from "@/components/river/river-loading-controller";
import type { RiverMotionStateId } from "@/components/river/river-motion-state";
import {
  RIVER_3D_QUALITY_PRESETS,
  type River3DQualityPreset,
} from "@/components/river/river-section-config";
import {
  resolveViewportTier,
  type RiverThemeMode,
  type RiverViewportTier,
} from "@/components/river/river-stage-config";

class RiverWebGLErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
  } catch {
    return false;
  }
}

export interface RiverCanvas3DProps {
  initialQuality?: River3DQualityPreset["id"];
  forcedDpr?: 1 | 1.25 | 1.5;
  startCompleted?: boolean;
  onIntroComplete?: () => void;
  onFirstVisibleFrame?: () => void;
  onCanvasMountChange?: (mounted: boolean) => void;
  onFallbackRequired?: (reason: string) => void;
  onMotionStateChange?: (stateId: RiverMotionStateId) => void;
  onLifecycleChange?: (lifecycle: RiverLifecycleStateId) => void;
  onFrameMetrics?: (jsUpdateMs: number, particleCount: number) => void;
}

export default function RiverCanvas3D({
  initialQuality = "high",
  forcedDpr,
  startCompleted = false,
  onIntroComplete,
  onFirstVisibleFrame,
  onCanvasMountChange,
  onFallbackRequired,
  onMotionStateChange,
  onLifecycleChange,
  onFrameMetrics,
}: RiverCanvas3DProps) {
  const [tier, setTier] = useState<RiverViewportTier>(() =>
    typeof window !== "undefined" ? resolveViewportTier(window.innerWidth) : "desktop",
  );
  const [themeMode, setThemeMode] = useState<RiverThemeMode>(() =>
    readActiveThemeMode(),
  );
  const [quality, setQuality] = useState<River3DQualityPreset["id"]>(() => {
    if (typeof window === "undefined") return initialQuality;
    const t = resolveViewportTier(window.innerWidth);
    if (t === "mobile" || t === "tablet") return "medium";
    return initialQuality;
  });
  const [isPausedOffscreen, setIsPausedOffscreen] = useState(false);

  const invalidateRef = useRef<(() => void) | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const cleanupContextRef = useRef<(() => void) | null>(null);
  const onFallbackRef = useRef(onFallbackRequired);
  const onCanvasMountRef = useRef(onCanvasMountChange);

  const handleStateChange = useCallback(
    (nextState: RiverMotionStateId) => {
      hostRef.current?.setAttribute("data-motion-state", nextState);
      onMotionStateChange?.(nextState);
    },
    [onMotionStateChange],
  );

  const handleLifecycleChange = useCallback(
    (nextLifecycle: RiverLifecycleStateId) => {
      hostRef.current?.setAttribute("data-river-lifecycle", nextLifecycle);
      onLifecycleChange?.(nextLifecycle);
    },
    [onLifecycleChange],
  );

  const {
    stateRef,
    stepFrame,
    markWebglReady,
    markFirstFrameRendered,
    markFallback,
    prefersReducedMotion,
  } = useRiverMotionController({
    startCompleted,
    onStateChange: handleStateChange,
    onLifecycleChange: handleLifecycleChange,
    onIntroComplete,
    onThemeChange: (nextTheme) => {
      setThemeMode(nextTheme);
      invalidateRef.current?.();
    },
    onLandmarksChange: (_, nextTier, nextTheme) => {
      setTier(nextTier);
      setThemeMode(nextTheme);
      invalidateRef.current?.();
    },
    onScrollInvalidate: () => {
      const snap = stateRef.current;
      const shouldPause = snap.isHidden || snap.isBelowFooter;
      setIsPausedOffscreen((prev) => (prev === shouldPause ? prev : shouldPause));
      invalidateRef.current?.();
    },
  });

  const markFallbackRef = useRef(markFallback);
  useEffect(() => {
    onFallbackRef.current = onFallbackRequired;
    onCanvasMountRef.current = onCanvasMountChange;
    markFallbackRef.current = markFallback;
  }, [markFallback, onCanvasMountChange, onFallbackRequired]);

  const attachContextListeners = useCallback(
    (canvasEl: HTMLCanvasElement) => {
      cleanupContextRef.current?.();
      const handleContextLost = (event: Event) => {
        event.preventDefault();
        markFallbackRef.current("webgl-context-lost");
        onFallbackRef.current?.("webgl-context-lost");
      };
      const handleContextRestored = () => {
        markWebglReady(true);
        invalidateRef.current?.();
      };
      canvasEl.addEventListener("webglcontextlost", handleContextLost);
      canvasEl.addEventListener("webglcontextrestored", handleContextRestored);
      cleanupContextRef.current = () => {
        canvasEl.removeEventListener("webglcontextlost", handleContextLost);
        canvasEl.removeEventListener("webglcontextrestored", handleContextRestored);
      };
    },
    [markWebglReady],
  );

  useEffect(() => {
    onCanvasMountRef.current?.(true);
    if (canvasElRef.current) {
      attachContextListeners(canvasElRef.current);
    }
    if (!isWebGLAvailable()) {
      markFallbackRef.current("webgl-unavailable");
      onFallbackRef.current?.("webgl-unavailable");
    }
    return () => {
      onCanvasMountRef.current?.(false);
      cleanupContextRef.current?.();
      cleanupContextRef.current = null;
    };
  }, [attachContextListeners]);

  const handleRegisterInvalidate = useCallback((fn: () => void) => {
    invalidateRef.current = fn;
  }, []);

  const handlePerformanceDecline = useCallback(() => {
    setQuality((prev) =>
      prev === "high" ? "medium" : prev === "medium" ? "low" : "low",
    );
  }, []);

  const maxDpr =
    forcedDpr ?? (tier === "mobile" ? 1 : RIVER_3D_QUALITY_PRESETS[quality].maxDpr);
  const frameloop =
    prefersReducedMotion || isPausedOffscreen ? "demand" : "always";

  return (
    <div
      ref={hostRef}
      data-testid="river-of-intelligence-canvas"
      data-river-engine="r3f-webgl"
      data-river-mode={prefersReducedMotion ? "reduced-static" : "animated"}
      data-motion-state={prefersReducedMotion ? "REDUCED_MOTION" : "READING_IDLE"}
      data-river-lifecycle={
        prefersReducedMotion
          ? "REDUCED_MOTION"
          : startCompleted
            ? "RIVER_ACTIVE"
            : "INITIALIZING"
      }
      data-river-quality={quality}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full will-change-transform [contain:strict]"
    >
      <RiverWebGLErrorBoundary
        onError={() => onFallbackRequired?.("webgl-render-error")}
      >
        <Canvas
          dpr={[1, maxDpr]}
          frameloop={frameloop}
          camera={{ fov: 42, position: [0, 0, 10.2], near: 0.1, far: 100 }}
          gl={{
            antialias: false,
            alpha: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            markWebglReady(true);
            canvasElRef.current = gl.domElement;
            attachContextListeners(gl.domElement);
          }}
        >
          <RiverScene3D
            controllerStateRef={stateRef}
            stepFrame={stepFrame}
            markFirstFrameRendered={markFirstFrameRendered}
            quality={quality}
            tier={tier}
            themeMode={themeMode}
            onRegisterInvalidate={handleRegisterInvalidate}
            onFirstVisibleFrame={onFirstVisibleFrame}
            onPerformanceDecline={handlePerformanceDecline}
            onFrameMetrics={onFrameMetrics}
          />
        </Canvas>
      </RiverWebGLErrorBoundary>
    </div>
  );
}
