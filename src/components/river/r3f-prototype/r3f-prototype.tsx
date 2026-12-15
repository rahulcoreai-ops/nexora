"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import RiverCanvas3D from "@/components/river/r3f/river-canvas-3d";
import { RiverStaticFallback } from "@/components/river/river-fallback";
import type { RiverMotionStateId } from "@/components/river/river-motion-state";
import {
  RIVER_3D_QUALITY_PRESETS,
  type River3DQualityPreset,
} from "@/components/river/river-section-config";
import {
  RIVER_STAGE_CONFIGS,
  resolveViewportTier,
  type RiverThemeMode,
  type RiverViewportTier,
} from "@/components/river/river-stage-config";

/**
 * Isolated testbench route (`/river-prototype`) reusing the production R3F 3D engine
 * (`RiverCanvas3D`) with interactive quality, DPR, and theme controls.
 */
export function R3FRiverPrototype() {
  const [quality, setQuality] = useState<River3DQualityPreset["id"]>("medium");
  const [dpr, setDpr] = useState<1 | 1.25 | 1.5>(1);
  const [themeMode, setThemeMode] = useState<RiverThemeMode>("dark");
  const [tier, setTier] = useState<RiverViewportTier>("desktop");
  const [webglFallback, setWebglFallback] = useState(false);

  const telemetryRef = useRef<HTMLSpanElement>(null);
  const motionBadgeRef = useRef<HTMLSpanElement>(null);
  const jsAvgRef = useRef(0);
  const frameCountRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeMode);
  }, [themeMode]);

  useEffect(() => {
    const updateTier = () => setTier(resolveViewportTier(window.innerWidth));
    updateTier();
    window.addEventListener("resize", updateTier, { passive: true });
    return () => window.removeEventListener("resize", updateTier);
  }, []);

  const handleMotionStateChange = useCallback((stateId: RiverMotionStateId) => {
    if (motionBadgeRef.current) {
      motionBadgeRef.current.textContent = stateId;
    }
  }, []);

  const handleFrameMetrics = useCallback((jsMs: number, particleCount: number) => {
    frameCountRef.current += 1;
    jsAvgRef.current = jsAvgRef.current * 0.9 + jsMs * 0.1;
    if (frameCountRef.current % 15 === 0 && telemetryRef.current) {
      telemetryRef.current.textContent = `${particleCount.toLocaleString()} pts · ${jsAvgRef.current.toFixed(2)}ms JS`;
    }
  }, []);

  const bgColor = themeMode === "dark" ? "#0b0d0c" : "#f6f7f3";
  const textColor = themeMode === "dark" ? "#f3f5f2" : "#171b17";
  const subColor = themeMode === "dark" ? "#a5ada7" : "#59635b";
  const borderColor =
    themeMode === "dark" ? "rgba(243,245,242,0.14)" : "rgba(23,27,23,0.14)";
  const panelBg =
    themeMode === "dark" ? "rgba(16,20,17,0.76)" : "rgba(255,255,255,0.82)";

  return (
    <div
      data-theme={themeMode}
      className="relative min-h-dvh transition-colors duration-200"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      {webglFallback ? (
        <RiverStaticFallback />
      ) : (
        <RiverCanvas3D
          key={`${quality}-${dpr}`}
          initialQuality={quality}
          forcedDpr={dpr}
          onFallbackRequired={() => setWebglFallback(true)}
          onMotionStateChange={handleMotionStateChange}
          onFrameMetrics={handleFrameMetrics}
        />
      )}

      <header className="sticky top-3 z-30 mx-auto max-w-[1280px] px-4">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs"
          style={{ backgroundColor: panelBg, borderColor }}
        >
          <div className="flex items-center gap-3">
            <span
              className="font-mono font-semibold tracking-wider"
              style={{ color: themeMode === "dark" ? "#c7f36b" : "#526b2d" }}
            >
              NEXORA · R3F 3D ENGINE TESTBENCH
            </span>
            <span
              ref={motionBadgeRef}
              className="rounded-full border px-2 py-0.5 font-mono text-[11px]"
              style={{ borderColor }}
            >
              READING_IDLE
            </span>
            <span
              ref={telemetryRef}
              className="font-mono text-[11px]"
              style={{ color: subColor }}
            >
              {RIVER_3D_QUALITY_PRESETS[quality].label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["low", "medium", "high"] as const).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuality(q)}
                aria-pressed={quality === q}
                className="rounded-full border px-2.5 py-1 font-mono text-[11px]"
                style={{
                  borderColor,
                  backgroundColor:
                    quality === q
                      ? themeMode === "dark"
                        ? "#c7f36b"
                        : "#526b2d"
                      : "transparent",
                  color:
                    quality === q
                      ? themeMode === "dark"
                        ? "#0b0d0c"
                        : "#f6f7f3"
                      : textColor,
                }}
              >
                {RIVER_3D_QUALITY_PRESETS[q].label}
              </button>
            ))}

            {([1, 1.25, 1.5] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDpr(d)}
                aria-pressed={dpr === d}
                className="rounded-full border px-2.5 py-1 font-mono text-[11px]"
                style={{
                  borderColor,
                  backgroundColor:
                    dpr === d
                      ? themeMode === "dark"
                        ? "#c7f36b"
                        : "#526b2d"
                      : "transparent",
                  color:
                    dpr === d
                      ? themeMode === "dark"
                        ? "#0b0d0c"
                        : "#f6f7f3"
                      : textColor,
                }}
              >
                DPR {d}
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                setThemeMode((prev) => (prev === "dark" ? "light" : "dark"))
              }
              className="rounded-full border px-3 py-1 font-mono text-[11px]"
              style={{ borderColor }}
            >
              Theme: {themeMode}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {RIVER_STAGE_CONFIGS.map((stage) => (
          <section
            key={stage.id}
            id={stage.anchorId}
            data-river-stage={stage.id}
            className="flex min-h-[880px] flex-col justify-center border-b py-20"
            style={{ borderColor }}
          >
            <div
              className="max-w-xl rounded-2xl border p-6"
              style={{ backgroundColor: panelBg, borderColor }}
            >
              <p
                className="font-mono text-xs uppercase tracking-[0.14em]"
                style={{ color: themeMode === "dark" ? "#c7f36b" : "#526b2d" }}
              >
                {stage.id} · Branches {stage.branchesByTier[tier]}
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold">
                {stage.label}
              </h2>
              <p className="mt-2 text-sm" style={{ color: subColor }}>
                Production R3F 3D shader renderer sharing the normalized NEXORA
                spline geometry and attention-aware motion state machine.
              </p>
            </div>
          </section>
        ))}
        <footer className="py-16 text-xs" style={{ color: subColor }}>
          R3F Testbench Footer — River fades cleanly above this boundary.
        </footer>
      </main>
    </div>
  );
}
