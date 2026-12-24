# Phase 3 — Experiment A: Spherical Globe Cursor Wake Report

**Route:** `/river-experiments/phase-3?experiment=globe-wake&stage=globe`  
**Implementation:** `src/components/river/experiments/phase-3/experiment-globe-wake.ts`, `experiment-river-shaders.ts`

---

## 1. Implementation Details

- Added `GLSL_GLOBE_WAKE_BLOCK` inside the pure-Globe fast-path (`uMorphProgress <= 0.001`) of `EXPERIMENT_VERTEX_SHADER`.
- Parameters: `interactionRadius = 0.72 * uGlobeRadius`, `radialScale = 0.14`, `tangentialScale = 0.11`, `depthRippleScale = 0.08`, combined XY vector clamped to `0.22 * uGlobeRadius` **after** summing radial + tangential components.
- Recovery: Declarative decay via `uPointerWake` (`exp(-dt * 3.1)` in `useRiverMotionController`), disabled under `prefers-reduced-motion`.

## 2. Visual & Performance Results (`1440×900`, Headed Chromium)

- **Screenshots:** `p3-globe-idle.png`, `p3-globe-wake-hover.png`, `p3-globe-recovery.png`, `p3-globe-light.png` (scratch `phase3-qa/`).
- **Visual Observation:** Hovering `(510, 240)` produces a clean localized parting & fluid swirl pocket around the cursor without detached particles; moving offscreen recovers cleanly to the exact Fibonacci sphere silhouette.
- **Measured `rAF` During Active Hover (`91` frames):** `16.59 ms` mean (`60.3 FPS`), `17.50 ms` P95, `17.70 ms` max, `0` frames `> 24 ms`, `0` frames `> 32 ms`, `0` console/page errors.

## 3. Acceptance & Rollback
- **Status:** **PASS** — Ready for Phase 4 integration candidate.
- **Rollback:** Isolated to `src/components/river/experiments/phase-3/`; production `river-shaders.ts` is untouched.
