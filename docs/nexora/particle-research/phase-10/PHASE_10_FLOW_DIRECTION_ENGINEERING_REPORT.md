# Phase 10 — Flow Direction Engineering Report

## 1. Audited Flow Conflicts
1. **Opposing Wave Phase (`river-shaders.ts:252-253`):**
   - `waveA = sin(evalYNorm * 46.0 - uTime * 0.95 + strandPhi)` traveled downstream (`- uTime`), while `waveB = cos(evalYNorm * 22.0 + uTime * 0.52 - strandPhi * 1.25)` traveled upstream (`+ uTime`), creating standing/counter-propagating lateral wobbles.
2. **Playground Eddy Vertical Reversal (`river-shaders.ts:294-297`):**
   - `riverY += sin(eddyAngle) * eddyR * 0.45` pushed particles backward against the downward spline flow.
3. **Scroll Reversal Risk (`river-particles-3d.tsx:207`):**
   - Unclamped `ambientFlow` could briefly dip/reverse during fast upward scroll.

## 2. Coherent Flow Calibration
- Unified both traveling wave harmonics downstream (`- uTime`) with smoother wavelengths:
  - `waveA = sin(evalYNorm * 26.0 - uTime * 0.85 + strandPhi)`
  - `waveB = cos(evalYNorm * 13.0 - uTime * 0.48 - strandPhi * 1.15)`
- Bounded Playground eddy vertical modulation (`sin(eddyAngle) * eddyR * 0.16`, `eddyR = (0.15 + abs(aCross) * 0.22) * expW`) so lateral eddies glide without reversing stream direction.
- Clamped `ambientFlow` in `river-particles-3d.tsx` to `Math.max(0.008, ...)` so upward scrolling gently eases speed without reversing the River.
- Verified continuous downstream motion delta (`flowMotionDelta: true`) in `phase10-verify.json`.
