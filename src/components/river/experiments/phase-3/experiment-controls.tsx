"use client";

import { useState } from "react";
import type {
  Phase3ExperimentId,
  Phase3ExperimentParams,
} from "@/components/river/experiments/phase-3/experiment-config";

interface ExperimentControlsProps {
  params: Phase3ExperimentParams;
  stageLock: "auto" | "globe" | "river";
  telemetry: string;
  onChangeParams: (next: Phase3ExperimentParams) => void;
  onChangeStageLock: (next: "auto" | "globe" | "river") => void;
  onReset: () => void;
}

export function ExperimentControls({
  params,
  stageLock,
  telemetry,
  onChangeParams,
  onChangeStageLock,
  onReset,
}: ExperimentControlsProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Phase 3 Experiment Controls"
      className="fixed right-3 top-3 z-50 w-72 rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/90 p-3 text-xs text-[var(--nx-text-primary)] shadow-xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-semibold tracking-tight">Phase 3 Lab</p>
          <p className="text-[10px] text-[var(--nx-text-muted)]">{telemetry}</p>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="cursor-pointer rounded-full border border-[var(--nx-border)] px-2.5 py-1 text-[11px] hover:border-[var(--nx-accent)]"
        >
          {collapsed ? "Expand" : "Hide"}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-3 space-y-2.5 border-t border-[var(--nx-border)] pt-2.5">
          <label className="block space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-[var(--nx-text-muted)]">
              Experiment
            </span>
            <select
              value={params.experiment}
              onChange={(e) =>
                onChangeParams({
                  ...params,
                  experiment: e.target.value as Phase3ExperimentId,
                })
              }
              className="w-full rounded-lg border border-[var(--nx-border)] bg-[var(--nx-surface)] px-2 py-1 text-xs"
            >
              <option value="baseline">Baseline (Control)</option>
              <option value="globe-wake">Exp A: Globe Wake</option>
              <option value="curl-flow">Exp B: Organic Curl Flow</option>
              <option value="mobile-dpr">Exp D: Mobile DPR</option>
            </select>
          </label>

          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] text-[var(--nx-text-secondary)]">Stage</span>
            <div className="flex gap-1">
              {(["auto", "globe", "river"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeStageLock(mode)}
                  className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] capitalize ${
                    stageLock === mode
                      ? "bg-[var(--nx-accent)] font-semibold text-[var(--nx-bg)]"
                      : "border border-[var(--nx-border)]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between">
            <span>Globe Wake</span>
            <input
              type="checkbox"
              checked={params.wakeEnabled}
              onChange={(e) =>
                onChangeParams({ ...params, wakeEnabled: e.target.checked })
              }
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Wake Intensity</span>
              <span>{params.wakeIntensity.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={params.wakeIntensity}
              onChange={(e) =>
                onChangeParams({ ...params, wakeIntensity: Number(e.target.value) })
              }
              className="w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Radius Scale</span>
              <span>{params.interactionRadiusScale.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.35}
              max={1.1}
              step={0.05}
              value={params.interactionRadiusScale}
              onChange={(e) =>
                onChangeParams({
                  ...params,
                  interactionRadiusScale: Number(e.target.value),
                })
              }
              className="w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Swirl Strength</span>
              <span>{params.swirlStrength.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={params.swirlStrength}
              onChange={(e) =>
                onChangeParams({ ...params, swirlStrength: Number(e.target.value) })
              }
              className="w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between">
              <span>Curl Amplitude</span>
              <span>{params.curlAmplitude.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={params.curlAmplitude}
              onChange={(e) =>
                onChangeParams({ ...params, curlAmplitude: Number(e.target.value) })
              }
              className="w-full"
            />
          </label>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                onChangeParams({
                  ...params,
                  themeMode: params.themeMode === "dark" ? "light" : "dark",
                })
              }
              className="flex-1 cursor-pointer rounded-lg border border-[var(--nx-border)] px-2 py-1 text-[11px]"
            >
              Theme: {params.themeMode}
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeParams({
                  ...params,
                  dpr: params.dpr === 1 ? 1.25 : 1,
                })
              }
              className="flex-1 cursor-pointer rounded-lg border border-[var(--nx-border)] px-2 py-1 text-[11px]"
            >
              DPR: {params.dpr}
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="w-full cursor-pointer rounded-lg border border-[var(--nx-border)] py-1 text-[11px] hover:border-[var(--nx-accent)]"
          >
            Reset Parameters
          </button>
        </div>
      )}
    </aside>
  );
}
