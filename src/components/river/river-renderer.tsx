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
import { usePreloaderOverlay } from "@/components/providers/nexora-providers";
import { NexoraPreloader } from "@/components/river/nexora-preloader";
import {
  createPreloaderSession,
  isPreloaderReadyToReveal,
  PRELOADER_MAX_WAIT_MS,
  PRELOADER_REVEAL_TRANSITION_MS,
  type PreloaderSessionController,
  type PreloaderSessionState,
} from "@/components/river/preloader-controller";
import type { RiverCanvas3DProps } from "@/components/river/r3f/river-canvas-3d";
import { RiverOfIntelligenceCanvas } from "@/components/river/river-canvas";
import { RiverStaticFallback } from "@/components/river/river-fallback";
import {
  probeDomCriticalReadiness,
  type RiverLifecycleStateId,
} from "@/components/river/river-loading-controller";
import { useRiverContext } from "@/components/river/river-provider";
import type { River3DQualityPreset } from "@/components/river/river-section-config";

const emptySubscribe = () => () => { };

const subscribeReducedMotionMedia = (cb: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => { };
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
  /** Defers downloading Three/R3F chunks slightly when preloader is bypassed. */
  deferThreeLoad?: boolean;
}

/**
 * Single production River entry point mounted in HomePage.
 * Renders the full-page NEXORA preloader on initial entry while preparing
 * the landing page and initializing the unified WebGL River into GLOBE_ACTIVE
 * behind the overlay, then reveals cleanly once GLOBE_ACTIVE + >= 2 visible frames
 * + critical DOM/fonts are verified.
 */
export function RiverRenderer({
  initialQuality = "high",
  deferThreeLoad = false,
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
  const { setPreloaderActive: setOverlayPreloaderActive } =
    usePreloaderOverlay();

  // Capture initial intro state once on mount so startCompleted never flips mid-session
  const [initialIntroCompleted] = useState<boolean>(
    () => riverCtx?.introCompleted ?? false,
  );

  const sessionRef = useRef<PreloaderSessionController | null>(null);
  const [sessionState, setSessionState] = useState<PreloaderSessionState>(() => ({
    sessionId: "ssr-initial",
    phase: initialIntroCompleted ? "PAGE_REVEALED" : "PAGE_RENDERING",
    progressPct: initialIntroCompleted ? 100 : 18,
    fadingOut: false,
    dismissed: initialIntroCompleted,
    timedOut: false,
    disposed: false,
    signals: {
      domReady: initialIntroCompleted,
      fontsReady: initialIntroCompleted,
      threeChunkLoaded: initialIntroCompleted,
      riverLifecycle: initialIntroCompleted ? "RIVER_ACTIVE" : null,
      firstVisibleFrame: initialIntroCompleted,
    },
  }));
  const [LoadedCanvas3D, setLoadedCanvas3D] =
    useState<ComponentType<RiverCanvas3DProps> | null>(null);
  const [fallback2D, setFallback2D] = useState(false);

  const requestedMode = mounted ? readRequestedEngineMode() : "auto";
  const resolvedQuality = mounted
    ? readRequestedQuality(riverCtx?.quality ?? initialQuality)
    : initialQuality;

  // Manage PreloaderSessionController lifecycle with StrictMode safety
  useEffect(() => {
    if (!mounted) return;
    const session = createPreloaderSession({
      skipImmediately: initialIntroCompleted,
    });
    sessionRef.current = session;

    const unsubscribe = session.subscribe((next) => {
      setSessionState(next);
    });

    return () => {
      unsubscribe();
      session.dispose();
      if (sessionRef.current === session) {
        sessionRef.current = null;
      }
    };
  }, [initialIntroCompleted, mounted]);

  // Load R3F chunk and report to active session
  useEffect(() => {
    if (!mounted || prefersReducedMotion || requestedMode === "2d" || fallback2D) {
      return;
    }
    const session = sessionRef.current;
    if (!session) return;
    const sid = session.sessionId;

    let cancelled = false;
    const loadThreeEngine = () => {
      void import("@/components/river/r3f/river-canvas-3d").then((mod) => {
        if (!cancelled && session.isSessionActive(sid)) {
          setLoadedCanvas3D(() => mod.default);
          session.updateSignals({ threeChunkLoaded: true }, sid);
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

  // Probe critical DOM readiness
  useEffect(() => {
    if (!mounted || prefersReducedMotion || requestedMode === "2d" || fallback2D) {
      return;
    }
    const session = sessionRef.current;
    if (!session) return;
    const sid = session.sessionId;

    const rafId = window.requestAnimationFrame(() => {
      probeDomCriticalReadiness(false, false);
      session.updateSignals({ domReady: true }, sid);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [fallback2D, mounted, prefersReducedMotion, requestedMode]);

  // Probe fonts readiness
  useEffect(() => {
    if (!mounted || prefersReducedMotion || requestedMode === "2d" || fallback2D) {
      return;
    }
    const session = sessionRef.current;
    if (!session) return;
    const sid = session.sessionId;

    let cancelled = false;
    const markFonts = () => {
      if (!cancelled) {
        session.updateSignals({ fontsReady: true }, sid);
      }
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(markFonts, markFonts);
      const fontSafetyTimer = window.setTimeout(markFonts, 900);
      return () => {
        cancelled = true;
        window.clearTimeout(fontSafetyTimer);
      };
    }

    const immediate = window.setTimeout(markFonts, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(immediate);
    };
  }, [fallback2D, mounted, prefersReducedMotion, requestedMode]);

  // Single defensive timeout per active session
  useEffect(() => {
    if (
      !mounted ||
      initialIntroCompleted ||
      prefersReducedMotion ||
      requestedMode === "2d" ||
      fallback2D
    ) {
      return;
    }
    const session = sessionRef.current;
    if (!session) return;

    session.armDefensiveTimeout(
      PRELOADER_MAX_WAIT_MS,
      () => {
        riverCtx?.markIntroCompleted();
      },
      PRELOADER_REVEAL_TRANSITION_MS,
    );
  }, [
    fallback2D,
    initialIntroCompleted,
    mounted,
    prefersReducedMotion,
    requestedMode,
    riverCtx,
  ]);

  // Trigger 380ms fade-out once GLOBE_ACTIVE + >=2 visible frames + DOM/fonts ready (or defensive timeout)
  const readyToReveal = isPreloaderReadyToReveal(sessionState);
  useEffect(() => {
    if (!mounted || !readyToReveal) return;
    const session = sessionRef.current;
    if (!session) return;
    if (sessionState.fadingOut || sessionState.dismissed) return;

    session.startReveal(PRELOADER_REVEAL_TRANSITION_MS, () => {
      riverCtx?.markIntroCompleted();
    });
  }, [
    mounted,
    readyToReveal,
    riverCtx,
    sessionState.dismissed,
    sessionState.fadingOut,
  ]);

  const showPreloader = !sessionState.dismissed && !initialIntroCompleted;
  const preloaderActive =
    mounted &&
    !prefersReducedMotion &&
    requestedMode !== "2d" &&
    !fallback2D &&
    showPreloader;

  // Keep FloatingChatbot and background UI inert while preloader is active
  useEffect(() => {
    setOverlayPreloaderActive(preloaderActive);
    riverCtx?.setPreloaderActive(preloaderActive);
    return () => {
      setOverlayPreloaderActive(false);
      riverCtx?.setPreloaderActive(false);
    };
  }, [preloaderActive, riverCtx, setOverlayPreloaderActive]);

  const handleFirstVisibleFrame = useCallback(() => {
    sessionRef.current?.updateSignals({ firstVisibleFrame: true });
  }, []);

  const handleLifecycleChange = useCallback(
    (lifecycle: RiverLifecycleStateId) => {
      sessionRef.current?.updateSignals({ riverLifecycle: lifecycle });
    },
    [],
  );

  const handleFallbackRequired = useCallback(() => {
    sessionRef.current?.dismissImmediately();
    setFallback2D(true);
    riverCtx?.markIntroCompleted();
    riverCtx?.setBackend("canvas-2d-fallback");
  }, [riverCtx]);

  // SSR + initial hydration frame: render static River backdrop + full-page Preloader
  // (<noscript> automatically hides the preloader when JS is disabled)
  if (!mounted) {
    return (
      <>
        <RiverStaticFallback
          variant="river-static"
          mode="animated"
          motionState="READING_IDLE"
          lifecycle="BOOTSTRAP"
          engineLabel="ssr-river-bootstrap"
          exposeTestId
        />
        <NexoraPreloader
          phase="PAGE_RENDERING"
          progressPct={18}
          fadingOut={false}
          prefersReducedMotion={prefersReducedMotion}
        />
      </>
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

  return (
    <>
      {LoadedCanvas3D ? (
        <LoadedCanvas3D
          initialQuality={resolvedQuality}
          startCompleted={initialIntroCompleted}
          onLifecycleChange={handleLifecycleChange}
          onFirstVisibleFrame={handleFirstVisibleFrame}
          onFallbackRequired={handleFallbackRequired}
        />
      ) : (
        <RiverStaticFallback
          variant="river-static"
          mode="animated"
          motionState="READING_IDLE"
          lifecycle="BOOTSTRAP"
          engineLabel="ssr-river-bootstrap"
          exposeTestId
        />
      )}

      {showPreloader ? (
        <NexoraPreloader
          phase={sessionState.phase}
          progressPct={sessionState.progressPct}
          fadingOut={sessionState.fadingOut}
          prefersReducedMotion={prefersReducedMotion}
        />
      ) : null}
    </>
  );
}
