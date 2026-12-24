# Phase 4 — Rollback, Experimental Retention & Risk Report

## 1. Production Files Modified
1. `src/components/river/r3f/river-shaders.ts` (Checkpoint A Globe Wake + Checkpoint B Organic Curl)
2. `src/components/river/r3f/river-particles-3d.tsx` (`prefersReducedMotion` guard on `uPointerWake`)
3. `src/components/river/river-canvas.tsx` (`data-river-engine="canvas-2d"` attribute)

## 2. Experimental Files Retained
- `src/components/river/experiments/phase-3/*`, `src/app/river-experiments/phase-3/page.tsx`, `src/tests/river-experiments-phase3.test.tsx`, and `e2e/river-experiments.spec.ts` remain intact and isolated for side-by-side comparison.
- Safe future cleanup: once Phase 4 is signed off, `src/components/river/experiments/phase-3/` and `/river-experiments/phase-3` can be removed without affecting production.

## 3. Rollback Instructions
- **Rollback Checkpoint B only:** Remove lines 275–286 (`Phase 4 Checkpoint B`) in `src/components/river/r3f/river-shaders.ts`.
- **Rollback Checkpoint A only:** Restore `mvGlobe` before `meridianWave` and remove lines 151–171 (`Phase 4 Checkpoint A`) in `src/components/river/r3f/river-shaders.ts`.
- **Rollback Checkpoint C only:** Remove `data-river-engine="canvas-2d"` from `src/components/river/river-canvas.tsx`.
