# Phase 2 — Phase 3 Experiment Plan

**Rule:** All experiments run in an isolated branch/prototype (`src/components/river/r3f-prototype/` or query-flagged harness) and must **not** alter production `/` until individually approved.

---

## Experiment A — Spherical Globe Cursor Wake (Priority 1)
- **Objective:** Add localized repulsion + tangential swirl to the pure Particle Globe.
- **Hypothesis:** A bounded 2D-projected spherical wake (`radius = 0.72 * uGlobeRadius`, max displacement `0.22 * uGlobeRadius`) makes the Globe feel responsive without breaking its 3D silhouette.
- **Files Involved:** `river-shaders.ts` (pure-Globe branch `L99-L168`), `river-particles-3d.tsx`.
- **Isolated Test Location:** `/river-prototype?exp=globe-wake`
- **Performance Budget:** `<= 0.05 ms` added JS; `>= 58 FPS` on `1440×900`.
- **Pass/Fail Criteria:** Smooth parting + swirl on mouse move; full recovery within `1.2s` of `mouseleave`; `0` detached particles; `0` console errors.
- **Rollback:** Revert shader branch in `river-shaders.ts`.

## Experiment B — Organic Curl River Flow (Priority 1)
- **Objective:** Replace vertical lane stiffness in `Playground` / `AI Workspace` with organic multi-frequency curl streamlines.
- **Hypothesis:** Modulating `lateralNorm` by `expW`/`appW`-weighted curl waves creates natural silk-like curvature without affecting `Pricing` or `Footer`.
- **Files Involved:** `river-shaders.ts` (`L220-L265`).
- **Isolated Test Location:** `/river-prototype?exp=curl-flow`
- **Performance Budget:** `<= 0.1 ms` GPU vertex overhead; `>= 58 FPS`.
- **Pass/Fail Criteria:** Visible organic S-curves in `Playground`; `Pricing` remains `<= 0.1` opacity; `0` particle resets across section boundaries.
- **Rollback:** Revert lateral wave expression in `river-shaders.ts`.

## Experiment C — Cursor-Local Neural Filaments (Optional / Priority 3)
- **Objective:** Evaluate whether `<= 24` faint cursor-local connection lines add value without AI-template clutter.
- **Hypothesis:** Restrained filaments (`opacity <= 0.16`, desktop-only) around `Spark` particles may enrich hover feedback, or may prove visually distracting.
- **Files Involved:** New isolated helper in `r3f-prototype/`.
- **Performance Budget:** `<= 0.3 ms` CPU; `0` per-frame allocations.
- **Pass/Fail Criteria:** Only promote if art-direction review confirms clear visual improvement over Points-only; otherwise **discard**.

## Experiment D — Mobile DPR `1.25` & Particle Quality Comparison (Priority 2)
- **Objective:** Compare `maxDpr = 1` vs `maxDpr = 1.25` at `390×844` and `360×780` (`medium` `2,850` pts vs `2,400` pts).
- **Hypothesis:** `maxDpr = 1.25` improves nano-particle sharpness on Retina mobile if frame interval stays `<= 16.7 ms` mean / `<= 24 ms` P95.
- **Files Involved:** `river-canvas-3d.tsx:177` (tested via isolated `forcedDpr` prop on `/river-prototype`).
- **Pass/Fail Criteria:** Promote only if P95 `rAF <= 24 ms` and `0` frames `> 32 ms` under mobile emulation.
- **Rollback:** Keep `maxDpr = 1` on `tier === "mobile"`.
