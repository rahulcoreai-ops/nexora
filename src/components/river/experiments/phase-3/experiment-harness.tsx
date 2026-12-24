"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExperimentCanvas } from "@/components/river/experiments/phase-3/experiment-canvas";
import {
  DEFAULT_PHASE3_PARAMS,
  parseExperimentId,
  type Phase3ExperimentParams,
} from "@/components/river/experiments/phase-3/experiment-config";
import { ExperimentControls } from "@/components/river/experiments/phase-3/experiment-controls";

function readInitialSearchParams(): {
  exp: Phase3ExperimentParams["experiment"];
  dpr: 1 | 1.25;
  stage: "auto" | "globe" | "river";
} {
  if (typeof window === "undefined") {
    return { exp: "globe-wake", dpr: 1, stage: "auto" };
  }
  const sp = new URLSearchParams(window.location.search);
  const exp = parseExperimentId(sp.get("experiment"));
  const dpr = sp.get("dpr") === "1.25" ? 1.25 : 1;
  const stageRaw = sp.get("stage");
  const stage =
    stageRaw === "globe" || stageRaw === "river" ? stageRaw : "auto";
  return { exp, dpr, stage };
}

export function ExperimentHarness() {
  const [params, setParams] = useState<Phase3ExperimentParams>(() => {
    const init = readInitialSearchParams();
    return {
      ...DEFAULT_PHASE3_PARAMS,
      experiment: init.exp,
      dpr: init.dpr,
    };
  });
  const [stageLock, setStageLock] = useState<"auto" | "globe" | "river">(() => {
    return readInitialSearchParams().stage;
  });
  const [telemetry, setTelemetry] = useState("Initializing...");
  const frameCounterRef = useRef(0);
  const jsAvgRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", params.themeMode);
  }, [params.themeMode]);

  const handleFrameMetrics = useCallback((jsMs: number, count: number) => {
    frameCounterRef.current += 1;
    jsAvgRef.current = jsAvgRef.current * 0.9 + jsMs * 0.1;
    if (frameCounterRef.current % 15 === 0) {
      setTelemetry(`${count.toLocaleString()} pts · ${jsAvgRef.current.toFixed(2)} ms JS`);
    }
  }, []);

  return (
    <div className="relative min-h-dvh bg-[var(--nx-bg)] text-[var(--nx-text-primary)]">
      <ExperimentCanvas
        params={params}
        stageLock={stageLock}
        onFrameMetrics={handleFrameMetrics}
      />

      <ExperimentControls
        params={params}
        stageLock={stageLock}
        telemetry={telemetry}
        onChangeParams={setParams}
        onChangeStageLock={setStageLock}
        onReset={() => {
          setParams(DEFAULT_PHASE3_PARAMS);
          setStageLock("auto");
        }}
      />

      {/* 7 NEXORA-proportioned landmark sections for authentic LUT measurement */}
      <main className="relative z-10 mx-auto max-w-6xl px-6">
        <section id="top" data-river-stage="hero" className="flex min-h-[850px] items-center">
          <div className="max-w-md space-y-3 rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/55 p-6 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-widest text-[var(--nx-accent)]">
              Phase 3 Isolated Lab · {params.experiment}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">Hero: Globe &amp; Source</h1>
            <p className="text-sm text-[var(--nx-text-secondary)]">
              Move pointer over the Particle Globe or scroll down to inspect section flow.
            </p>
          </div>
        </section>

        <section
          id="how-it-works"
          data-river-stage="distribution"
          className="grid min-h-[820px] grid-cols-1 items-center gap-5 py-20 md:grid-cols-4"
        >
          {["01", "02", "03", "04"].map((step) => (
            <div
              key={step}
              data-testid={`workflow-step-${step}`}
              className="h-56 rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/45 p-5 backdrop-blur-sm"
            >
              <span className="text-xs text-[var(--nx-accent)]">STEP {step}</span>
            </div>
          ))}
        </section>

        <section
          id="adaptive-intelligence"
          data-river-stage="convergence"
          className="flex min-h-[750px] items-center justify-center py-20"
        >
          <div className="h-64 w-full max-w-xl rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/45 p-6 backdrop-blur-sm">
            Adaptive Intelligence (Convergence)
          </div>
        </section>

        <section
          id="workspace"
          data-river-stage="application"
          className="flex min-h-[900px] items-center justify-end py-20"
        >
          <div className="h-96 w-full max-w-2xl rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/45 p-6 backdrop-blur-sm">
            AI Workspace (Application)
          </div>
        </section>

        <section
          id="playground"
          data-river-stage="experimentation"
          className="flex min-h-[880px] items-center justify-center py-20"
        >
          <div className="h-80 w-full max-w-4xl rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/45 p-6 backdrop-blur-sm">
            Prompt Playground (Experimentation · Curl Flow Target)
          </div>
        </section>

        <section
          id="pricing"
          data-river-stage="clarity"
          className="flex min-h-[780px] items-center justify-center py-20"
        >
          <div className="h-72 w-full max-w-3xl rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/45 p-6 backdrop-blur-sm">
            Pricing (Clarity — Unchanged Low Opacity)
          </div>
        </section>

        <section
          id="get-started"
          data-river-stage="continuation"
          className="flex min-h-[540px] items-center justify-center py-16"
        >
          <div className="h-48 w-full max-w-3xl rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface)]/45 p-6 backdrop-blur-sm">
            Get Started (Continuation Horizon)
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[var(--nx-border)] py-16 text-center text-xs text-[var(--nx-text-muted)]">
        Phase 3 Isolated Experiment Route
      </footer>
    </div>
  );
}
