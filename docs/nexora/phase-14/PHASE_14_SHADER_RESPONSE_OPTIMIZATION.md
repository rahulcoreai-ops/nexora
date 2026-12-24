# Phase 14 — Shader & Controller Response Optimization

## 1. Controller Tuning (`src/components/river/river-motion-controller.ts`)
- Increased pointer position tracking responsiveness from `exp(-safeDt * 8.5)` to `exp(-safeDt * 38)` (`0.456` per 60Hz frame, converging within `<= 3 frames` / `~48ms`).
- Raised velocity smoothing to `exp(-safeDt * 10.0)` and wake attack rate to `exp(-safeDt * 14.0)`, while keeping smooth leave decay (`exp(-safeDt * 3.5)`).
- Added an idle short-circuit (`else if (snap.pointerWake > 0 || Math.abs(snap.pointerVx) > 0.01 || Math.abs(snap.pointerVy) > 0.01)`) so stationary/inactive pointers perform zero per-frame pointer math.

## 2. Shader & Uniform Tuning (`river-shaders.ts`, `river-particles-3d.tsx`)
- Softened whole-Globe cursor spin/tilt (`0.20 -> 0.08`, `0.09 -> 0.04`) so the Globe stays anchored under the cursor while particles part smoothly in `wakeRadiusNdc = 0.24` (`maxDisp = 0.24 * uGlobeRadius`, `wakeGlowBoost = 0.26`).
- Guarded `uPointerNdc` / `uPointerWake` writes in `RiverParticles3D` with `if (wakeVal > 0 || u.uPointerWake.value !== 0)` to skip redundant uniform updates when idle.
