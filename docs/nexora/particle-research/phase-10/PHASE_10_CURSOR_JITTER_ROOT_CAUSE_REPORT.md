# Phase 10 — Cursor Jitter Root-Cause Report

## 1. Confirmed Root Causes
Code audit of `river-motion-controller.ts`, `river-particles-3d.tsx`, `river-wake-3d.ts`, and `river-shaders.ts` identified four causes of cursor-hover jitter:
1. **Discontinuous Swirl Sign Flip (`river-shaders.ts:333`):**
   - `float swirlSign = (wv.x * dir.y - wv.y * dir.x) >= 0.0 ? 1.0 : -1.0;`
   - Any particle near the pointer velocity axis flipped tangential direction instantaneously between `+1.0` and `-1.0`, causing visible snapping/vibration.
2. **High-Frequency Z-Wave Interference (`river-shaders.ts:336`):**
   - `wakeSumZ += sin(dist * 3.0 - wv.w * 4.2) * 0.24 * str;` across 10 overlapping wake slots created shimmering Z-displacement and perspective point-size jitter (`10.2 / camDist`).
3. **Unfiltered Finite-Difference Pointer Velocity (`river-motion-controller.ts:482`):**
   - `pointerVx = (pointerX - prevX) / safeDt` amplified `1–3px` raw pointer jitter into noisy `pointerWake` spikes.
4. **Immediate `uPointerNdc` Reset on Leave (`river-particles-3d.tsx:266`):**
   - `snap.pointerActive ? snap.pointerNdcX : 0` snapped `uPointerNdc` back to `(0, 0)` on `pointerleave` instead of letting `uPointerWake` decay smoothly at the last pointer position.
