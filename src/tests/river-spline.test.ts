import { describe, expect, it, vi } from "vitest";
import {
  CLARITY_MAX_OPACITY_MULTIPLIER,
  RIVER_STAGE_CONFIGS,
  getRiverStageConfig,
  resolveViewportTier,
} from "@/components/river/river-stage-config";
import {
  clamp01,
  evaluateFieldProfile,
  normalizeLandmarks,
  sampleActiveBranches,
  sampleRiverPoint,
} from "@/components/river/river-spline";
import {
  RiverThemeAtlasCache,
  colorWithAlpha,
  resolveRiverThemePalette,
} from "@/components/river/river-theme-atlas";

function midpointOf(stageId: (typeof RIVER_STAGE_CONFIGS)[number]["id"]): number {
  const cfg = getRiverStageConfig(stageId);
  return (cfg.yStart + cfg.yEnd) * 0.5;
}

describe("River of Intelligence — Core Geometry, Config & Theme Atlas", () => {
  it("produces finite normalized coordinates and continuous C0/smooth transitions across [0, 1]", () => {
    const step = 0.005;
    let prevProfile = evaluateFieldProfile(0, "desktop", "dark");
    let prevPoint = sampleRiverPoint(0, 0, "desktop", 1.2, "dark");

    for (let y = step; y <= 1.0001; y += step) {
      const clampedY = Math.min(1, y);
      const profile = evaluateFieldProfile(clampedY, "desktop", "dark");
      const point = sampleRiverPoint(clampedY, 0, "desktop", 1.2, "dark");

      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(1);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(1);

      expect(Number.isFinite(profile.opacityMultiplier)).toBe(true);
      expect(Number.isFinite(profile.flowWidth)).toBe(true);

      // Verify no sudden spatial or opacity discontinuities between fine adjacent steps
      expect(Math.abs(point.x - prevPoint.x)).toBeLessThan(0.035);
      expect(Math.abs(profile.opacityMultiplier - prevProfile.opacityMultiplier)).toBeLessThan(0.06);

      prevProfile = profile;
      prevPoint = point;
    }

    // Continuation stage tapers opacity cleanly to 0 at y = 1.0
    const bottomProfile = evaluateFieldProfile(1.0, "desktop", "dark");
    expect(bottomProfile.opacityMultiplier).toBe(0);
  });

  it("produces deterministic output in forward and reverse scroll order", () => {
    const ys = [0.05, 0.22, 0.37, 0.55, 0.73, 0.85, 0.96];
    const forward = ys.map((y) => sampleActiveBranches(y, "desktop", 2.5, "dark"));
    const reverse = [...ys]
      .reverse()
      .map((y) => sampleActiveBranches(y, "desktop", 2.5, "dark"))
      .reverse();

    expect(forward).toEqual(reverse);
  });

  it("splits into 4 distinct ordered streams in desktop Distribution and converges back to 1 in Adaptive Intelligence", () => {
    const heroBranches = sampleActiveBranches(midpointOf("hero"), "desktop");
    expect(heroBranches).toHaveLength(1);

    const distMid = midpointOf("distribution");
    const distBranches = sampleActiveBranches(distMid, "desktop");
    expect(distBranches).toHaveLength(4);

    // Distinct left-to-right spatial separation across the 4 desktop columns
    const xs = distBranches.map((p) => p.x);
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[2]);
    expect(xs[2]).toBeLessThan(xs[3]);
    expect(xs[3] - xs[0]).toBeGreaterThan(0.5);

    const convergenceMid = midpointOf("convergence");
    const convergenceBranches = sampleActiveBranches(convergenceMid, "desktop");
    expect(convergenceBranches).toHaveLength(1);
    expect(convergenceBranches[0].x).toBeGreaterThan(0.35);
    expect(convergenceBranches[0].x).toBeLessThan(0.65);
  });

  it("adapts branch topology across tablet (paired) and mobile (single centered stream)", () => {
    expect(resolveViewportTier(1440)).toBe("desktop");
    expect(resolveViewportTier(1024)).toBe("desktop");
    expect(resolveViewportTier(768)).toBe("tablet");
    expect(resolveViewportTier(430)).toBe("mobile");
    expect(resolveViewportTier(360)).toBe("mobile");

    const distMid = midpointOf("distribution");
    const tabletBranches = sampleActiveBranches(distMid, "tablet");
    expect(tabletBranches).toHaveLength(2);
    expect(tabletBranches[1].x - tabletBranches[0].x).toBeGreaterThan(0.25);

    const mobileBranches = sampleActiveBranches(distMid, "mobile");
    expect(mobileBranches).toHaveLength(1);
    expect(Math.abs(mobileBranches[0].x - 0.5)).toBeLessThan(0.08);
  });

  it("creates 2 distinct pathways in Application (Workspace & Academy) and maintains localized clusters in Playground", () => {
    const appMid = midpointOf("application");
    const appBranches = sampleActiveBranches(appMid, "desktop");
    expect(appBranches).toHaveLength(2);
    expect(appBranches[1].x - appBranches[0].x).toBeGreaterThan(0.3);

    const expMid = midpointOf("experimentation");
    const expBranches = sampleActiveBranches(expMid, "desktop", 1.5);
    expect(expBranches).toHaveLength(3);
    const expSpread = Math.max(...expBranches.map((b) => b.x)) - Math.min(...expBranches.map((b) => b.x));
    expect(expSpread).toBeGreaterThan(0.35);
  });

  it("enforces Clarity (Pricing) narrow width, minimal opacity <= 0.10, and zero pointer interference", () => {
    const clarity = getRiverStageConfig("clarity");
    expect(clarity.opacityMultiplier).toBeLessThanOrEqual(
      CLARITY_MAX_OPACITY_MULTIPLIER,
    );
    expect(clarity.pointerInfluence).toBe(0);

    for (let y = clarity.yStart + 0.01; y <= clarity.yEnd - 0.01; y += 0.015) {
      const profile = evaluateFieldProfile(y, "desktop", "dark");
      expect(profile.activeBranches).toBe(1);
      expect(profile.opacityMultiplier).toBeLessThanOrEqual(
        CLARITY_MAX_OPACITY_MULTIPLIER + 1e-6,
      );
      expect(profile.flowWidth).toBeLessThan(0.15);

      const lightProfile = evaluateFieldProfile(y, "desktop", "light");
      expect(lightProfile.opacityMultiplier).toBeLessThanOrEqual(
        CLARITY_MAX_OPACITY_MULTIPLIER + 1e-6,
      );
    }
  });

  it("sanitizes invalid, out-of-range, NaN, Infinity, and malformed landmark inputs safely", () => {
    expect(clamp01(Number.NaN)).toBe(0);
    expect(clamp01(-5)).toBe(0);
    expect(clamp01(99)).toBe(1);
    expect(clamp01(Number.POSITIVE_INFINITY)).toBe(0);

    const nanPoint = sampleRiverPoint(
      Number.NaN,
      -99,
      "desktop",
      Number.NaN,
      "dark",
    );
    expect(Number.isFinite(nanPoint.x)).toBe(true);
    expect(Number.isFinite(nanPoint.y)).toBe(true);
    expect(nanPoint.y).toBe(0);

    const badLandmarks = normalizeLandmarks([
      { id: "hero", yStart: Number.NaN, yEnd: -2 },
      { id: "distribution", yStart: 0.9, yEnd: 0.2 }, // inverted
    ]);
    expect(badLandmarks).toHaveLength(RIVER_STAGE_CONFIGS.length);
    for (let i = 0; i < badLandmarks.length; i += 1) {
      expect(badLandmarks[i].yEnd).toBeGreaterThan(badLandmarks[i].yStart);
      if (i > 0) {
        expect(badLandmarks[i].yStart).toBeGreaterThanOrEqual(
          badLandmarks[i - 1].yEnd - 1e-6,
        );
      }
    }
  });

  it("caches Dark and Light Theme Atlas sprites cleanly, converts CSS colors, and handles OffscreenCanvas fallback", () => {
    expect(colorWithAlpha("#c7f36b", 0.5)).toBe("rgba(199, 243, 107, 0.5)");
    expect(colorWithAlpha("#526B2D", 0.25)).toBe("rgba(82, 107, 45, 0.25)");
    expect(colorWithAlpha("rgb(246, 247, 243)", 0.8)).toBe(
      "rgba(246, 247, 243, 0.8)",
    );

    const darkPalette = resolveRiverThemePalette("dark");
    const lightPalette = resolveRiverThemePalette("light");
    expect(darkPalette.accent.toLowerCase()).toBe("#c7f36b");
    expect(lightPalette.accent.toLowerCase()).toBe("#526b2d");

    // Simulate HTMLCanvas fallback when OffscreenCanvas is unavailable
    const origOffscreen = globalThis.OffscreenCanvas;
    Object.defineProperty(globalThis, "OffscreenCanvas", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const getCtxMock = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    getCtxMock.mockReturnValue(null);

    const atlasCache = new RiverThemeAtlasCache();
    const darkAtlas1 = atlasCache.getAtlas("dark");
    const darkAtlas2 = atlasCache.getAtlas("dark");
    expect(darkAtlas1).toBe(darkAtlas2); // Exact cached reference reused on unchanged tokens
    expect(darkAtlas1.backend).toBe("descriptor-fallback");

    const lightAtlas = atlasCache.getAtlas("light");
    expect(lightAtlas.cacheKey).not.toBe(darkAtlas1.cacheKey);
    expect(lightAtlas.palette.accent.toLowerCase()).toBe("#526b2d");

    atlasCache.invalidate();
    expect(atlasCache.getCachedKey()).toBeNull();

    // Verify HTMLCanvas sprite painting path when 2D context is available
    const fakeGrad = { addColorStop: vi.fn() };
    getCtxMock.mockReturnValue({
      createRadialGradient: vi.fn(() => fakeGrad),
      fillRect: vi.fn(),
      fillStyle: "",
    } as never);

    const htmlAtlas = atlasCache.getAtlas("dark");
    const htmlAtlasCached = atlasCache.getAtlas("dark");
    expect(htmlAtlas.backend).toBe("html-canvas");
    expect(htmlAtlas.sprites).not.toBeNull();
    expect(htmlAtlas).toBe(htmlAtlasCached);

    getCtxMock.mockRestore();
    Object.defineProperty(globalThis, "OffscreenCanvas", {
      configurable: true,
      writable: true,
      value: origOffscreen,
    });
  });
});
