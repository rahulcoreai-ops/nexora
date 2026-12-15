import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import {
  computeGlobePoint,
  populateGlobeAttributes,
} from "@/components/river/r3f/river-globe-geometry";
import {
  createRiverParticleGeometry,
  disposeRiverGpuResources,
} from "@/components/river/r3f/river-gpu-resources";
import { RIVER_VERTEX_SHADER } from "@/components/river/r3f/river-shaders";
import {
  DEFAULT_RIVER_LOADING_CONFIG,
  createRiverLoadingState,
  isCriticalReadinessSatisfied,
  isValidLifecycleTransition,
  stepRiverLoadingState,
  transitionRiverLifecycle,
  type RiverCriticalReadinessSignals,
} from "@/components/river/river-loading-controller";
import {
  hasSpaIntroCompleted,
  resetSpaIntroCompletionForTests,
} from "@/components/river/river-provider";

function fullReadySignals(overrides: Partial<RiverCriticalReadinessSignals> = {}): RiverCriticalReadinessSignals {
  return {
    isHydrated: true,
    domInteractive: true,
    heroMounted: true,
    navMounted: true,
    stylesApplied: true,
    webglReady: true,
    firstFrameRendered: true,
    ...overrides,
  };
}

describe("Phase 3.4: Intelligent Particle Globe -> River Morph", () => {
  afterEach(() => {
    resetSpaIntroCompletionForTests();
    vi.restoreAllMocks();
  });

  it("generates deterministic multi-layer Globe source positions preserving particle identity", () => {
    const a1 = computeGlobePoint(42, 3200, 0);
    const a2 = computeGlobePoint(42, 3200, 0);
    expect(a1).toEqual(a2);

    // Core sits near unit radius; Mist sits inside core glow; Foreground orbits slightly wider
    const corePt = computeGlobePoint(10, 3200, 0);
    const mistPt = computeGlobePoint(20, 3200, 4);
    const fgPt = computeGlobePoint(2, 3200, 2);

    const rCore = Math.hypot(corePt.x, corePt.y, corePt.z);
    const rMist = Math.hypot(mistPt.x, mistPt.y, mistPt.z);
    const rFg = Math.hypot(fgPt.x, fgPt.y, fgPt.z);

    expect(rCore).toBeGreaterThan(0.8);
    expect(rCore).toBeLessThan(1.15);
    expect(rMist).toBeGreaterThan(0.18);
    expect(rMist).toBeLessThan(0.65);
    expect(rFg).toBeGreaterThan(1.0);
    expect(rFg).toBeLessThan(1.35);

    const pos = new Float32Array(300 * 3);
    const seeds = new Float32Array(300);
    const layers = new Float32Array(300);
    for (let i = 0; i < 300; i += 1) layers[i] = i % 5;
    populateGlobeAttributes(pos, seeds, layers, 300);
    expect(seeds.every((v) => v >= 0 && v <= 1)).toBe(true);
  });

  it("packs Globe source & stagger seed into shared River BufferGeometry within WebGL attribute limits and disposes cleanly", () => {
    const geo = createRiverParticleGeometry(500);
    const attrNames = Object.keys(geo.attributes);
    // WebGL guaranteed minimum MAX_VERTEX_ATTRIBS is 16
    expect(attrNames.length).toBeLessThanOrEqual(16);
    expect(geo.getAttribute("position")).toBeDefined();
    expect(geo.getAttribute("aGlobeSeed")).toBeDefined();

    const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
    let nonZeroCount = 0;
    for (let i = 0; i < posAttr.count; i += 1) {
      const r = Math.hypot(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      if (r > 0.1) nonZeroCount += 1;
    }
    expect(nonZeroCount).toBe(500);

    expect(RIVER_VERTEX_SHADER).toContain("uMorphProgress");
    expect(RIVER_VERTEX_SHADER).toContain("uFormationProgress");

    const disposeSpy = vi.spyOn(geo, "dispose");
    disposeRiverGpuResources(geo, null, null);
    expect(disposeSpy).toHaveBeenCalledTimes(1);
  });

  it("enforces valid lifecycle transitions and completes BOOTSTRAP -> GLOBE -> MORPH -> RIVER smoothly", () => {
    const state = createRiverLoadingState({ nowMs: 0 });
    expect(state.lifecycle).toBe("BOOTSTRAP");

    // Reject invalid direct jump without override
    expect(isValidLifecycleTransition("BOOTSTRAP", "MORPHING_TO_RIVER")).toBe(false);
    expect(transitionRiverLifecycle(state, "MORPHING_TO_RIVER", 10)).toBe(false);
    expect(state.lifecycle).toBe("BOOTSTRAP");

    // Step BOOTSTRAP -> INITIALIZING -> GLOBE_FORMING
    const ready = fullReadySignals();
    let t = 16;
    stepRiverLoadingState(state, {
      nowMs: t,
      dtSec: 0.016,
      signals: { ...ready, webglReady: false, firstFrameRendered: false },
      scrollY: 0,
      isHidden: false,
      prefersReducedMotion: false,
    });
    expect(state.lifecycle).toBe("INITIALIZING");

    t += 16;
    stepRiverLoadingState(state, {
      nowMs: t,
      dtSec: 0.016,
      signals: ready,
      scrollY: 0,
      isHidden: false,
      prefersReducedMotion: false,
    });
    expect(state.lifecycle).toBe("GLOBE_FORMING");

    // Hidden tab pauses formation timers cleanly
    const frozenFormation = state.formationProgress;
    stepRiverLoadingState(state, {
      nowMs: t + 50,
      dtSec: 0.032,
      signals: ready,
      scrollY: 0,
      isHidden: true,
      prefersReducedMotion: false,
    });
    expect(state.formationProgress).toBe(frozenFormation);

    // Advance past formationDurationMs -> GLOBE_ACTIVE
    for (let i = 0; i < 30; i += 1) {
      t += 20;
      stepRiverLoadingState(state, {
        nowMs: t,
        dtSec: 0.02,
        signals: ready,
        scrollY: 0,
        isHidden: false,
        prefersReducedMotion: false,
      });
    }
    expect(state.formationProgress).toBe(1);
    expect(["GLOBE_ACTIVE", "READY_TO_MORPH", "MORPHING_TO_RIVER"]).toContain(
      state.lifecycle,
    );

    // Advance through hold & morph -> RIVER_ACTIVE
    for (let i = 0; i < 120; i += 1) {
      t += 20;
      stepRiverLoadingState(state, {
        nowMs: t,
        dtSec: 0.02,
        signals: ready,
        scrollY: 0,
        isHidden: false,
        prefersReducedMotion: false,
      });
    }
    expect(state.lifecycle).toBe("RIVER_ACTIVE");
    expect(state.morphProgress).toBe(1);
    expect(state.formationProgress).toBe(1);
  });

  it("never deadlocks when external readiness delays exceed maxReadyWaitMs and accelerates morph on scroll", () => {
    const partialSignals = fullReadySignals({ stylesApplied: false });
    expect(isCriticalReadinessSatisfied(partialSignals)).toBe(false);

    const state = createRiverLoadingState({ nowMs: 0 });
    stepRiverLoadingState(state, {
      nowMs: 16,
      dtSec: 0.016,
      signals: partialSignals,
      scrollY: 0,
      isHidden: false,
      prefersReducedMotion: false,
    });
    expect(state.lifecycle).toBe("GLOBE_FORMING");

    // Step past formation + maxReadyWaitMs even though stylesApplied stayed false
    let t = 32;
    const stepsNeeded =
      Math.ceil(
        (DEFAULT_RIVER_LOADING_CONFIG.formationDurationMs +
          DEFAULT_RIVER_LOADING_CONFIG.maxReadyWaitMs) /
          32,
      ) + 60;
    for (let i = 0; i < stepsNeeded; i += 1) {
      t += 32;
      stepRiverLoadingState(state, {
        nowMs: t,
        dtSec: 0.032,
        signals: partialSignals,
        scrollY: 0,
        isHidden: false,
        prefersReducedMotion: false,
      });
    }
    expect(state.lifecycle).toBe("RIVER_ACTIVE");
    expect(state.morphProgress).toBe(1);

    // Pre-scrolled entry bypasses straight to RIVER_ACTIVE once WebGL ready
    const scrolledState = createRiverLoadingState({ nowMs: 0 });
    stepRiverLoadingState(scrolledState, {
      nowMs: 16,
      dtSec: 0.016,
      signals: fullReadySignals(),
      scrollY: DEFAULT_RIVER_LOADING_CONFIG.scrollBypassPx + 80,
      isHidden: false,
      prefersReducedMotion: false,
    });
    expect(scrolledState.lifecycle).toBe("RIVER_ACTIVE");
    expect(scrolledState.morphProgress).toBe(1);
  });

  it("handles reduced-motion, WebGL failure fallback, and SPA intro completion state cleanly", () => {
    const rm = createRiverLoadingState({ reducedMotion: true });
    expect(rm.lifecycle).toBe("REDUCED_MOTION");
    expect(rm.morphProgress).toBe(1);

    const fallback = createRiverLoadingState({ nowMs: 0 });
    stepRiverLoadingState(fallback, {
      nowMs: 20,
      dtSec: 0.016,
      signals: fullReadySignals({ webglReady: false }),
      scrollY: 0,
      isHidden: false,
      prefersReducedMotion: false,
      fallbackReason: "webgl-unavailable",
    });
    expect(fallback.lifecycle).toBe("STATIC_FALLBACK");
    expect(fallback.fallbackReason).toBe("webgl-unavailable");

    expect(hasSpaIntroCompleted()).toBe(false);
    const completed = createRiverLoadingState({ startCompleted: true });
    expect(completed.lifecycle).toBe("RIVER_ACTIVE");
    expect(completed.morphProgress).toBe(1);
  });
});
