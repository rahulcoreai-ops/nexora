import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RIVER_ART_DIRECTION } from "@/components/river/river-art-direction";
import { RiverOfIntelligenceCanvas } from "@/components/river/river-canvas";
import { measureRiverDomLandmarks } from "@/components/river/river-landmarks";
import {
  DEFAULT_RIVER_MOTION_CONFIG,
  createRiverMotionState,
  stepRiverMotionState,
} from "@/components/river/river-motion-state";
import { RiverParticleEngine } from "@/components/river/river-particle-engine";
import {
  LAYER_MICRO,
  LAYER_MID,
  LAYER_MIST,
  LAYER_SPARK,
  MAX_DOCUMENT_PARTICLES,
  createRiverParticlePool,
  getActivePoolCount,
} from "@/components/river/river-particle-pool";
import {
  POINTER_MAX_DISPLACEMENT,
  computePointerDeflection,
  createPointerFieldState,
  stepPointerField,
} from "@/components/river/river-pointer-field";
import { normalizeLandmarks } from "@/components/river/river-spline";
import { RiverThemeAtlasCache } from "@/components/river/river-theme-atlas";

function createMockCanvasContext() {
  return {
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    setTransform: vi.fn(),
    globalAlpha: 1,
    fillStyle: "",
  } as unknown as CanvasRenderingContext2D;
}

describe("River of Intelligence — Particle Engine, Attention-Aware Motion & Lifecycle", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.removeAttribute("data-theme");
  });

  it("allocates a deterministic multi-layer particle pool using art-direction config", () => {
    const poolA = createRiverParticlePool(MAX_DOCUMENT_PARTICLES);
    const poolB = createRiverParticlePool(MAX_DOCUMENT_PARTICLES);

    expect(poolA.yNorm).toEqual(poolB.yNorm);
    expect(poolA.size).toEqual(poolB.size);
    expect(poolA.layer).toEqual(poolB.layer);

    let microCount = 0;
    let midCount = 0;
    let sparkCount = 0;
    let mistCount = 0;
    for (let i = 0; i < poolA.capacity; i += 1) {
      if (poolA.layer[i] === LAYER_MICRO) microCount += 1;
      else if (poolA.layer[i] === LAYER_MID) midCount += 1;
      else if (poolA.layer[i] === LAYER_SPARK) sparkCount += 1;
      else if (poolA.layer[i] === LAYER_MIST) mistCount += 1;
    }

    // Layer A Micro river body stays visually dominant over Depth, Spark, and Mist
    expect(microCount).toBeGreaterThan(midCount * 2);
    expect(midCount).toBeGreaterThan(sparkCount);
    expect(sparkCount).toBeGreaterThan(mistCount);

    expect(getActivePoolCount("desktop", 8)).toBe(RIVER_ART_DIRECTION.poolByTier.desktop);
    expect(getActivePoolCount("desktop", 8)).toBeGreaterThan(
      getActivePoolCount("tablet", 8),
    );
    expect(getActivePoolCount("tablet", 8)).toBeGreaterThan(
      getActivePoolCount("mobile", 8),
    );
    expect(getActivePoolCount("desktop", 4)).toBeLessThan(
      getActivePoolCount("desktop", 8),
    );
  });

  it("transitions cleanly across ACTIVE_SCROLL, SECTION_TRANSITION, READING_IDLE, EXTENDED_IDLE, TAB_HIDDEN, and REDUCED_MOTION", () => {
    const cfg = DEFAULT_RIVER_MOTION_CONFIG;
    const machine = createRiverMotionState(1000, 0, "hero", cfg);
    expect(machine.state).toBe("READING_IDLE");

    // 1. Scroll input triggers ACTIVE_SCROLL and accelerates smoothly
    const s1 = stepRiverMotionState(
      machine,
      {
        nowMs: 1016,
        dtSec: 0.016,
        scrollY: 45,
        velocityPxSec: 1200,
        dominantStageId: "hero",
        isHidden: false,
        prefersReducedMotion: false,
      },
      cfg,
    );
    expect(s1).toBe("ACTIVE_SCROLL");
    const activeSpeed = machine.flowSpeedFactor;
    expect(activeSpeed).toBeGreaterThan(0.65);

    // 2. Crossing stage boundary while scrolling triggers SECTION_TRANSITION without resetting simTime
    const prevTime = machine.simTimeSec;
    const s2 = stepRiverMotionState(
      machine,
      {
        nowMs: 1032,
        dtSec: 0.016,
        scrollY: 110,
        velocityPxSec: 1100,
        dominantStageId: "distribution",
        isHidden: false,
        prefersReducedMotion: false,
      },
      cfg,
    );
    expect(s2).toBe("SECTION_TRANSITION");
    expect(machine.simTimeSec).toBeGreaterThan(prevTime);

    // 3. Settling for 2s without scroll transitions into READING_IDLE (~15-20% drift)
    let stateAfterWait = machine.state;
    for (let t = 1100; t <= 4200; t += 30) {
      stateAfterWait = stepRiverMotionState(
        machine,
        {
          nowMs: t,
          dtSec: 0.03,
          scrollY: 110,
          velocityPxSec: 0,
          dominantStageId: "distribution",
          isHidden: false,
          prefersReducedMotion: false,
        },
        cfg,
      );
    }
    expect(stateAfterWait).toBe("READING_IDLE");
    expect(machine.flowSpeedFactor).toBeGreaterThanOrEqual(0.14);
    expect(machine.flowSpeedFactor).toBeLessThanOrEqual(0.24);

    // 4. Extended stationary dwell (10s+) eases into EXTENDED_IDLE without abrupt freeze
    for (let t = 4230; t <= 12500; t += 30) {
      stateAfterWait = stepRiverMotionState(
        machine,
        {
          nowMs: t,
          dtSec: 0.03,
          scrollY: 110,
          velocityPxSec: 0,
          dominantStageId: "distribution",
          isHidden: false,
          prefersReducedMotion: false,
        },
        cfg,
      );
    }
    expect(stateAfterWait).toBe("EXTENDED_IDLE");
    expect(machine.flowSpeedFactor).toBeGreaterThan(0.04);
    expect(machine.flowSpeedFactor).toBeLessThan(0.12);

    // 5. Tab hidden pauses updates and reports TAB_HIDDEN
    const hiddenState = stepRiverMotionState(
      machine,
      {
        nowMs: 12030,
        dtSec: 0.03,
        scrollY: 110,
        velocityPxSec: 0,
        dominantStageId: "distribution",
        isHidden: true,
        prefersReducedMotion: false,
      },
      cfg,
    );
    expect(hiddenState).toBe("TAB_HIDDEN");

    // 6. Reduced motion overrides into REDUCED_MOTION with zero velocity
    const reducedState = stepRiverMotionState(
      machine,
      {
        nowMs: 12060,
        dtSec: 0.03,
        scrollY: 110,
        velocityPxSec: 500,
        dominantStageId: "distribution",
        isHidden: false,
        prefersReducedMotion: true,
      },
      cfg,
    );
    expect(reducedState).toBe("REDUCED_MOTION");
    expect(machine.flowSpeedFactor).toBe(0);
  });

  it("keeps particle movement continuous across forward and reverse scroll velocities without teleporting", () => {
    const pool = createRiverParticlePool(120);
    const engine = new RiverParticleEngine();
    const initialSnap = Array.from(pool.yNorm);

    // Advance while stationary
    engine.stepParticles(pool, "desktop", 0.016, 0.2, 0);
    for (let i = 0; i < pool.capacity; i += 1) {
      const delta = pool.yNorm[i] - initialSnap[i];
      expect(delta).toBeGreaterThanOrEqual(-1.04);
      expect(Math.abs(delta) < 0.01 || Math.abs(delta - -1.04) < 0.01).toBe(true);
    }

    // Scroll downward then reverse scroll upward — positions stay finite in [-0.02, 1.02]
    for (let step = 0; step < 25; step += 1) {
      engine.stepParticles(pool, "desktop", 0.016, 1.4, 0.45);
    }
    for (let step = 0; step < 25; step += 1) {
      engine.stepParticles(pool, "desktop", 0.016, 1.2, -0.35);
    }
    for (let i = 0; i < pool.capacity; i += 1) {
      expect(Number.isFinite(pool.yNorm[i])).toBe(true);
      expect(pool.yNorm[i]).toBeGreaterThanOrEqual(-0.02);
      expect(pool.yNorm[i]).toBeLessThanOrEqual(1.02);
    }
  });

  it("enforces bounded fine-pointer laminar wake and zero deflection in Pricing or coarse pointer", () => {
    const pointer = createPointerFieldState();
    const out = { dx: 0, dy: 0 };

    pointer.finePointer = false;
    pointer.active = true;
    pointer.targetX = 400;
    pointer.targetY = 300;
    stepPointerField(pointer, 0.016);
    computePointerDeflection(415, 305, 1.0, pointer, out);
    expect(out.dx).toBe(0);
    expect(out.dy).toBe(0);

    pointer.finePointer = true;
    pointer.active = true;
    pointer.targetX = 400;
    pointer.targetY = 300;
    stepPointerField(pointer, 0.016);
    pointer.targetX = 445;
    pointer.targetY = 320;
    stepPointerField(pointer, 0.016);

    computePointerDeflection(435, 315, 1.0, pointer, out);
    const mag = Math.hypot(out.dx, out.dy);
    expect(mag).toBeGreaterThan(0);
    expect(mag).toBeLessThanOrEqual(POINTER_MAX_DISPLACEMENT + 1e-6);

    computePointerDeflection(435, 315, 0, pointer, out);
    expect(out.dx).toBe(0);
    expect(out.dy).toBe(0);

    pointer.active = false;
    for (let i = 0; i < 120; i += 1) {
      stepPointerField(pointer, 0.03);
    }
    expect(pointer.wakeEnergy).toBe(0);
  });

  it("renders cohesive viewport particles across Dark & Light themes and attenuates Pricing density", () => {
    const pool = createRiverParticlePool(640);
    const engine = new RiverParticleEngine();
    const pointer = createPointerFieldState();
    const atlasCache = new RiverThemeAtlasCache();
    const darkAtlas = atlasCache.getAtlas("dark");
    const lightAtlas = atlasCache.getAtlas("light");
    expect(lightAtlas.palette.accent.toLowerCase()).toBe("#526b2d");

    const measurements = {
      bands: normalizeLandmarks(),
      footerStartNorm: 0.94,
      distributionBranchXs: null,
    };

    const heroCtx = createMockCanvasContext();
    const heroMetrics = engine.render(heroCtx, pool, darkAtlas, pointer, measurements, {
      viewWidth: 1440,
      viewHeight: 900,
      docHeight: 8261,
      scrollY: 0,
      velocityPxSec: 0,
      flowSpeedFactor: 1,
      ambientBreathFactor: 1,
      timeSec: 0.5,
      tier: "desktop",
      themeMode: "dark",
      isStaticMode: false,
      pulseStageId: null,
      pulseIntensity: 0,
    });

    const pricingCtx = createMockCanvasContext();
    const pricingMetrics = engine.render(pricingCtx, pool, lightAtlas, pointer, measurements, {
      viewWidth: 1440,
      viewHeight: 900,
      docHeight: 8261,
      scrollY: 6750,
      velocityPxSec: 0,
      flowSpeedFactor: 0.2,
      ambientBreathFactor: 1,
      timeSec: 0.5,
      tier: "desktop",
      themeMode: "light",
      isStaticMode: false,
      pulseStageId: null,
      pulseIntensity: 0,
    });

    expect(heroMetrics.drawnCount).toBeGreaterThan(25);
    expect(pricingMetrics.drawnCount).toBeLessThan(heroMetrics.drawnCount);
  });

  it("cleans up ResizeObserver, MutationObserver, visibilitychange, and rAF on unmount", () => {
    const resizeDisconnect = vi.fn();
    const mutationDisconnect = vi.fn();
    const origResizeObserver = globalThis.ResizeObserver;
    const origMutationObserver = globalThis.MutationObserver;
    let mutationCallback: MutationCallback | null = null;

    globalThis.ResizeObserver = class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = resizeDisconnect;
    } as unknown as typeof ResizeObserver;

    globalThis.MutationObserver = class {
      constructor(cb: MutationCallback) {
        mutationCallback = cb;
      }
      observe = vi.fn();
      takeRecords = vi.fn(() => []);
      disconnect = mutationDisconnect;
    } as unknown as typeof MutationObserver;

    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation(() => 42);
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const getCtxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(createMockCanvasContext() as never);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { unmount } = render(<RiverOfIntelligenceCanvas />);
    const canvas = screen.getByTestId("river-of-intelligence-canvas");
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    expect(canvas.getAttribute("data-river-mode")).toBe("animated");
    expect(canvas.getAttribute("data-motion-state")).toBe("READING_IDLE");
    expect(rafSpy).toHaveBeenCalled();

    // Simulate tab hidden & visible transition
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(canvas.getAttribute("data-motion-state")).toBe("TAB_HIDDEN");
    expect(cancelSpy).toHaveBeenCalledWith(42);

    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(rafSpy.mock.calls.length).toBeGreaterThanOrEqual(2);

    // Theme mutation
    act(() => {
      document.documentElement.setAttribute("data-theme", "light");
      mutationCallback?.([], {} as MutationObserver);
    });

    unmount();
    expect(resizeDisconnect).toHaveBeenCalledTimes(1);
    expect(mutationDisconnect).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();

    getCtxSpy.mockRestore();
    globalThis.ResizeObserver = origResizeObserver;
    globalThis.MutationObserver = origMutationObserver;
  });

  it("never schedules requestAnimationFrame when prefers-reduced-motion is active", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    const rafSpy = vi.spyOn(window, "requestAnimationFrame");
    const getCtxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(createMockCanvasContext() as never);

    const { unmount } = render(<RiverOfIntelligenceCanvas />);
    const canvas = screen.getByTestId("river-of-intelligence-canvas");
    expect(canvas.getAttribute("data-river-mode")).toBe("reduced-static");
    expect(canvas.getAttribute("data-motion-state")).toBe("REDUCED_MOTION");
    expect(rafSpy).not.toHaveBeenCalled();

    unmount();
    getCtxSpy.mockRestore();
  });

  it("measures DOM landmarks safely even when stage elements are absent", () => {
    const result = measureRiverDomLandmarks(8261, 1440, 0);
    expect(result.bands).toHaveLength(7);
    expect(result.footerStartNorm).toBeGreaterThan(0);
    expect(result.footerStartNorm).toBeLessThanOrEqual(1);
  });
});
