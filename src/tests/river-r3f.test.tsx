import { act, render, renderHook, screen } from "@testing-library/react";
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  RIVER_3D_THEME_PALETTES,
  createRiverLutTexture,
  createRiverParticleGeometry,
  disposeRiverGpuResources,
  updateRiverLutTexture,
} from "@/components/river/r3f/river-gpu-resources";
import {
  LUT_COLS,
  LUT_ROWS,
  RIVER_FRAGMENT_SHADER,
  RIVER_VERTEX_SHADER,
  createRiverShaderUniforms,
  ensureRiverShaderUniforms,
} from "@/components/river/r3f/river-shaders";
import {
  WAKE_LIFETIME_SEC,
  WAKE_TRAIL_SLOTS,
  createWakeTrailState,
  stepWakeTrail,
} from "@/components/river/r3f/river-wake-3d";
import { isWebGLAvailable } from "@/components/river/r3f/river-canvas-3d";
import { useRiverMotionController } from "@/components/river/river-motion-controller";
import { RiverProvider } from "@/components/river/river-provider";
import { RiverRenderer } from "@/components/river/river-renderer";
import {
  RIVER_3D_QUALITY_PRESETS,
  RIVER_SECTION_3D_PROFILES,
  getSectionStageAnd3DProfile,
  resolveParticleCountForPreset,
} from "@/components/river/river-section-config";
import { normalizeLandmarks } from "@/components/river/river-spline";
import { RIVER_STAGE_CONFIGS } from "@/components/river/river-stage-config";

describe("River of Intelligence — Production R3F 3D Architecture", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, "", "/");
  });

  it("maps every NEXORA narrative stage to finite 3D spatial & camera profiles", () => {
    for (const cfg of RIVER_STAGE_CONFIGS) {
      const { stage, spatial } = getSectionStageAnd3DProfile(cfg.id);
      expect(stage.id).toBe(cfg.id);
      expect(spatial.id).toBe(cfg.id);
      expect(Number.isFinite(spatial.zDepthSpan)).toBe(true);
      expect(spatial.zDepthSpan).toBeGreaterThan(0);
    }
    expect(RIVER_SECTION_3D_PROFILES.clarity.zDepthSpan).toBeLessThan(
      RIVER_SECTION_3D_PROFILES.hero.zDepthSpan,
    );
    expect(RIVER_SECTION_3D_PROFILES.experimentation.eddyStrength).toBe(1);
    expect(RIVER_SECTION_3D_PROFILES.continuation.horizonFlare).toBe(1);
  });

  it("scales particle budgets cleanly across quality presets, viewport tiers, and low-core devices", () => {
    expect(RIVER_3D_QUALITY_PRESETS.low.maxDpr).toBe(1);
    expect(RIVER_3D_QUALITY_PRESETS.medium.maxDpr).toBe(1.25);
    expect(RIVER_3D_QUALITY_PRESETS.high.maxDpr).toBe(1.5);

    const highDesktop = resolveParticleCountForPreset("high", "desktop", 8);
    const medDesktop = resolveParticleCountForPreset("medium", "desktop", 8);
    const lowDesktop = resolveParticleCountForPreset("low", "desktop", 8);
    const lowMobile = resolveParticleCountForPreset("high", "mobile", 8);
    const lowCoreDesktop = resolveParticleCountForPreset("high", "desktop", 4);

    expect(highDesktop).toBeGreaterThan(medDesktop);
    expect(medDesktop).toBeGreaterThan(lowDesktop);
    expect(lowDesktop).toBeGreaterThan(lowMobile);
    expect(lowCoreDesktop).toBeLessThan(highDesktop);
  });

  it("allocates 5-layer BufferGeometry attributes, updates 128x4 GPU LUT, and disposes cleanly", () => {
    const geo = createRiverParticleGeometry(400);
    const layerAttr = geo.getAttribute("aLayer") as THREE.BufferAttribute;
    expect(layerAttr.count).toBe(400);

    const layerCounts = [0, 0, 0, 0, 0];
    for (let i = 0; i < layerAttr.count; i += 1) {
      layerCounts[layerAttr.getX(i)] += 1;
    }
    // Core(0), Secondary(1), Foreground(2), AccentSpark(3), Mist(4) all populated
    expect(layerCounts[0]).toBeGreaterThan(layerCounts[1]);
    expect(layerCounts[1]).toBeGreaterThan(0);
    expect(layerCounts[2]).toBeGreaterThan(0);
    expect(layerCounts[3]).toBeGreaterThan(0);
    expect(layerCounts[4]).toBeGreaterThan(0);

    const tex = createRiverLutTexture();
    expect(tex.image.width).toBe(LUT_COLS);
    expect(tex.image.height).toBe(LUT_ROWS);

    updateRiverLutTexture(
      tex,
      {
        bands: normalizeLandmarks(),
        footerStartNorm: 0.94,
        distributionBranchXs: [0.18, 0.41, 0.64, 0.86],
      },
      "desktop",
      "dark",
    );
    const data = tex.image.data as Float32Array;
    expect(Number.isFinite(data[0])).toBe(true);
    expect(RIVER_3D_THEME_PALETTES.dark.coreColor).toBe("#c7f36b");
    expect(RIVER_3D_THEME_PALETTES.light.coreColor).toBe("#526b2d");
    expect(RIVER_VERTEX_SHADER).toContain("uSplineLut");
    expect(RIVER_FRAGMENT_SHADER).toContain("gl_FragColor");

    const geoDispose = vi.spyOn(geo, "dispose");
    const texDispose = vi.spyOn(tex, "dispose");
    const mat = new THREE.ShaderMaterial();
    const matDispose = vi.spyOn(mat, "dispose");

    disposeRiverGpuResources(geo, mat, tex);
    expect(geoDispose).toHaveBeenCalledTimes(1);
    expect(matDispose).toHaveBeenCalledTimes(1);
    expect(texDispose).toHaveBeenCalledTimes(1);
  });

  it("maintains persistent 3D spatial wake trail impulses that smoothly decay after pointer departure", () => {
    const wake = createWakeTrailState();
    expect(wake.positions).toHaveLength(WAKE_TRAIL_SLOTS);
    expect(wake.velocities).toHaveLength(WAKE_TRAIL_SLOTS);

    stepWakeTrail(wake, 0.016, true, 1.2, 0.5, 2.0, -0.8, 0.9);
    expect(wake.positions[0].w).toBeGreaterThan(0.5);
    expect(wake.velocities[0].w).toBe(0);

    // Move pointer away and let trail decay naturally
    stepWakeTrail(wake, 0.08, true, 2.1, 0.9, 1.8, 0.4, 0.8);
    expect(wake.positions[1].w).toBeGreaterThan(0.5);

    stepWakeTrail(wake, 0.016, false, 2.1, 0.9, 0, 0, 0);
    for (let i = 0; i < 60; i += 1) {
      stepWakeTrail(wake, 0.03, false, 2.1, 0.9, 0, 0, 0);
    }
    for (let k = 0; k < WAKE_TRAIL_SLOTS; k += 1) {
      expect(wake.positions[k].w).toBe(0);
      expect(wake.velocities[k].w).toBeLessThanOrEqual(WAKE_LIFETIME_SEC + 0.05);
    }
  });

  it("renders lightweight static fallback under prefers-reduced-motion and Canvas 2D fallback under ?river=2d", () => {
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

    const { unmount } = render(<RiverRenderer />);
    const staticEl = screen.getByTestId("river-of-intelligence-canvas");
    expect(staticEl.getAttribute("data-river-mode")).toBe("reduced-static");
    expect(staticEl.getAttribute("data-motion-state")).toBe("REDUCED_MOTION");
    expect(staticEl.getAttribute("data-river-engine")).toBe("reduced-static");
    unmount();

    // Verify ?river=2d mounts Canvas 2D fallback explicitly
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    window.history.replaceState({}, "", "/?river=2d");
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<RiverRenderer />);
    const canvas2dEl = screen.getByTestId("river-of-intelligence-canvas");
    expect(canvas2dEl.tagName.toLowerCase()).toBe("canvas");
  });

  it("detects unavailable WebGL safely and preserves LUT continuity across dark and light themes", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(isWebGLAvailable()).toBe(false);

    const tex = createRiverLutTexture();
    const landmarks = {
      bands: normalizeLandmarks(),
      footerStartNorm: 0.94,
      distributionBranchXs: [0.18, 0.41, 0.64, 0.86] as [
        number,
        number,
        number,
        number,
      ],
    };

    updateRiverLutTexture(tex, landmarks, "desktop", "dark");
    const darkFirstTrunkX = (tex.image.data as Float32Array)[0];
    const darkAlpha = (tex.image.data as Float32Array)[3];

    updateRiverLutTexture(tex, landmarks, "desktop", "light");
    const lightFirstTrunkX = (tex.image.data as Float32Array)[0];
    const lightAlpha = (tex.image.data as Float32Array)[3];

    // Trunk geometry stays continuous between themes; light theme stays restrained
    expect(darkFirstTrunkX).toBe(lightFirstTrunkX);
    expect(lightAlpha).toBeLessThanOrEqual(darkAlpha);
    tex.dispose();

    render(
      <RiverProvider>
        <RiverRenderer initialQuality="medium" deferThreeLoad={false} />
      </RiverProvider>,
    );
    expect(screen.getByTestId("river-of-intelligence-canvas")).toBeDefined();
  });

  it("initializes and preserves 100% of GLSL uniforms including uHasActiveWake across creation & HMR repair", () => {
    const tex = createRiverLutTexture();
    const wake = createWakeTrailState();
    const uniforms = createRiverShaderUniforms({
      lutTexture: tex,
      simTimeSec: 0,
      flowOffset: 0,
      dpr: 1,
      sizeScale: 1,
      breath: 1,
      isMobile: false,
      enableForeground: true,
      formationProgress: 1,
      morphProgress: 0,
      globeRotation: 0,
      globePulse: 0,
      globeCenterX: -2.26,
      globeCenterY: 2.62,
      globeRadius: 1.06,
      globeAlphaScale: 0.8,
      wakePositions: wake.positions,
      wakeVelocities: wake.velocities,
      coreColor: "#c7f36b",
      sparkColor: "#f4ffe0",
      haloColor: "#8fc441",
      themeAlpha: 0.85,
      isDark: true,
    });

    const uniformRegex = /uniform\s+\w+\s+([a-zA-Z0-9_]+)(?:\s*\[\s*\d+\s*\])?;/g;
    const shaderSources = `${RIVER_VERTEX_SHADER}\n${RIVER_FRAGMENT_SHADER}`;
    const declaredUniforms = new Set<string>();
    for (const match of shaderSources.matchAll(uniformRegex)) {
      declaredUniforms.add(match[1]);
    }

    expect(declaredUniforms.has("uHasActiveWake")).toBe(true);
    for (const name of declaredUniforms) {
      expect(uniforms[name]).toBeDefined();
      expect(uniforms[name]?.value).toBeDefined();
    }

    // Simulate stale ShaderMaterial uniform dictionary missing uHasActiveWake during HMR
    const partialUniforms: Record<string, THREE.IUniform<unknown>> = {
      uTime: { value: 1.2 },
    };
    const repaired = ensureRiverShaderUniforms(partialUniforms, tex);
    expect(repaired.uHasActiveWake).toBeDefined();
    expect(() => {
      repaired.uHasActiveWake.value = 1;
    }).not.toThrow();
    expect(repaired.uHasActiveWake.value).toBe(1);
    tex.dispose();
  });

  it("Phase 14: uses live clip-space NDC pointer wake and low-latency pointer tracking with clean leave decay", () => {
    expect(RIVER_VERTEX_SHADER).toContain("vec2 ndcGlobe = clipGlobe.xy / max(0.001, clipGlobe.w);");
    expect(RIVER_VERTEX_SHADER).toContain("ndcGlobe.x - uPointerNdc.x");

    const { result } = renderHook(() => useRiverMotionController());
    const snap = result.current.stateRef.current;
    snap.pointerFine = true;
    snap.viewWidth = 1440;
    snap.viewHeight = 900;

    act(() => {
      window.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: 540,
          clientY: 225,
          pointerType: "mouse",
        }),
      );
      result.current.stepFrame(16, 0.016);
    });

    expect(snap.pointerActive).toBe(true);
    expect(snap.pointerNdcX).toBeCloseTo((540 / 1440) * 2 - 1, 3);
    expect(snap.pointerNdcY).toBeCloseTo(-((225 / 900) * 2 - 1), 3);
    expect(snap.pointerWake).toBeGreaterThan(0.05);

    // Move 100px right and verify fast convergence within 4 frames (64ms)
    act(() => {
      window.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: 640,
          clientY: 225,
          pointerType: "mouse",
        }),
      );
      for (let i = 0; i < 4; i += 1) {
        result.current.stepFrame(32 + i * 16, 0.016);
      }
    });
    expect(Math.abs(snap.pointerX - 640)).toBeLessThan(10);

    // Leave decays pointerWake smoothly to 0
    act(() => {
      window.dispatchEvent(new Event("pointerleave"));
      for (let i = 0; i < 90; i += 1) {
        result.current.stepFrame(120 + i * 32, 0.032);
      }
    });
    expect(snap.pointerActive).toBe(false);
    expect(snap.pointerWake).toBe(0);
  });
});
