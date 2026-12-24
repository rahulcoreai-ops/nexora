# Phase 10 — River Interaction Implementation Report

## 1. Controller Smoothing (`src/components/river/river-motion-controller.ts`)
- Damped pointer position smoothing: `posLerp = 1 - Math.exp(-safeDt * 8.5)`.
- Clamped instantaneous velocity (`[-1400, 1400] px/s`) and applied a dedicated low-pass exponential filter (`velLerp = 1 - Math.exp(-safeDt * 7.0)`) to `pointerVx` and `pointerVy`.
- Smoothed `pointerWake` (`1 - Math.exp(-safeDt * 5.0)` active, `Math.exp(-safeDt * 2.8)` decay on leave/blur/cancel).
- Removed the `(0, 0)` snap in `river-particles-3d.tsx` by passing `snap.pointerNdcX, snap.pointerNdcY` continuously.

## 2. Shader Stability (`src/components/river/r3f/river-shaders.ts`)
- Softened distance singularity guard: `float dist = sqrt(dot(diff, diff) + 0.015);`.
- Replaced discontinuous `swirlSign` step with continuous `smoothstep`:
  `float swirlSmooth = smoothstep(-0.35, 0.35, crossVal) * 2.0 - 1.0;`.
- Replaced oscillatory `sin(dist * 3.0 - wv.w * 4.2)` Z-ripple with a smooth non-oscillating bow (`wakeSumZ += -0.11 * str;`).
- Bounded wake field: `wakeRadius = 1.65`, radial parting `0.18 * str`, tangential deflection `0.10 * (0.25 + wv.z) * str * swirlSmooth`, combined XY clamp `0.34`, vertical factor `0.65`, Z clamp `[-0.22, 0.22]`.
