import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PHASE3_PARAMS,
  parseExperimentId,
} from "@/components/river/experiments/phase-3/experiment-config";
import { ExperimentControls } from "@/components/river/experiments/phase-3/experiment-controls";
import {
  EXPERIMENT_FRAGMENT_SHADER,
  EXPERIMENT_VERTEX_SHADER,
  createExperimentShaderUniforms,
  ensureExperimentShaderUniforms,
} from "@/components/river/experiments/phase-3/experiment-river-shaders";
import { createRiverLutTexture } from "@/components/river/r3f/river-gpu-resources";
import { RIVER_VERTEX_SHADER } from "@/components/river/r3f/river-shaders";
import { createWakeTrailState } from "@/components/river/r3f/river-wake-3d";

describe("Phase 3 Isolated Particle Experiments", () => {
  it("initializes and repairs every uniform declared in experimental shaders", () => {
    const tex = createRiverLutTexture();
    const wake = createWakeTrailState();
    const uniforms = createExperimentShaderUniforms({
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
      sparkColor: "#fbfff0",
      haloColor: "#98c24a",
      themeAlpha: 1.38,
      isDark: true,
      expWakeEnabled: true,
      expWakeIntensity: 1,
      expWakeRadiusScale: 0.72,
      expSwirlStrength: 1,
      expCurlEnabled: false,
      expCurlAmplitude: 1,
    });

    const uniformMatches = [
      ...`${EXPERIMENT_VERTEX_SHADER}\n${EXPERIMENT_FRAGMENT_SHADER}`.matchAll(
        /uniform\s+\w+\s+(u\w+)(?:\[\d+\])?\s*;/g,
      ),
    ].map((m) => m[1]);

    for (const key of uniformMatches) {
      expect(uniforms[key]).toBeDefined();
    }

    const repaired = ensureExperimentShaderUniforms({}, tex);
    for (const key of uniformMatches) {
      expect(repaired[key]).toBeDefined();
    }
    tex.dispose();
  });

  it("keeps production RIVER_VERTEX_SHADER completely isolated from experimental uniforms", () => {
    expect(RIVER_VERTEX_SHADER).not.toContain("uExpWakeEnabled");
    expect(RIVER_VERTEX_SHADER).not.toContain("uExpCurlEnabled");
  });

  it("parses experiment IDs and handles ExperimentControls interactions", () => {
    expect(parseExperimentId("globe-wake")).toBe("globe-wake");
    expect(parseExperimentId("curl-flow")).toBe("curl-flow");
    expect(parseExperimentId("mobile-dpr")).toBe("mobile-dpr");
    expect(parseExperimentId("unknown")).toBe("globe-wake");

    const onChangeParams = vi.fn();
    const onChangeStageLock = vi.fn();
    const onReset = vi.fn();

    render(
      <ExperimentControls
        params={DEFAULT_PHASE3_PARAMS}
        stageLock="auto"
        telemetry="6,400 pts · 0.10 ms JS"
        onChangeParams={onChangeParams}
        onChangeStageLock={onChangeStageLock}
        onReset={onReset}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "globe" }));
    expect(onChangeStageLock).toHaveBeenCalledWith("globe");

    fireEvent.click(screen.getByRole("button", { name: /reset parameters/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
