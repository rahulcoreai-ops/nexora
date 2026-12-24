# Phase 5 — Rollback & Risk Report

## 1. Files Modified in Phase 5
1. `src/components/river/r3f/river-shaders.ts`:
   - Added `__nxVerified` fast-path in `ensureRiverShaderUniforms()` (`L650-L659`, `L724`).
   - Replaced `pow(..., 3.0)` / `pow(..., 2.0)` with direct multiplications.
   - Guarded curl trig block behind `if ((appW + expW) > 0.005 && row3D.w < 4.9)`.
2. `src/components/river/r3f/river-particles-3d.tsx`:
   - Gated 10-tap `uWakePos` / `uWakeVel` `Vector4.copy()` loop with `hadActiveWakeRef` (`L267-L273`).

## 2. Rollback Instructions
- Revert the `__nxVerified` check in `ensureRiverShaderUniforms()` and the `if ((appW + expW) > 0.005 ...)` guard in `river-shaders.ts`, and restore the unconditional `uWakePos`/`uWakeVel` loop in `river-particles-3d.tsx`.
- Phase 3 experiments (`src/components/river/experiments/phase-3/*`) remain intact and untouched.
