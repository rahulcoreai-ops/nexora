# Phase 14 — Pointer Interaction Root-Cause Audit

## 1. Confirmed Root Causes
Inspection of `river-camera-3d.tsx`, `river-particles-3d.tsx`, `river-motion-controller.ts`, and `river-shaders.ts` identified three root causes behind the delayed, offset, and non-responsive Hero Globe mouse interaction:

1. **Camera-Offset Coordinate Mismatch (`river-shaders.ts` vs `river-camera-3d.tsx`):**
   - `RIVER_VERTEX_SHADER` previously computed `ptrWorld = vec2(uPointerNdc.x * uWorldHalfW, uPointerNdc.y * uWorldHalfH)` assuming an unshifted camera at `(0, 0, 10.2)` looking at `(0, 0, 0)`.
   - In `GLOBE_ACTIVE`, `RiverCamera3D` actually positions the camera at `(centerWorldX * 0.42, centerWorldY * 0.45, 9.8)` looking at `(centerWorldX * 0.28, centerWorldY * 0.35, 0)`. That mismatch shifted the wake center by `~26 CSS px` horizontally and `~71 CSS px` vertically (`~75.6 CSS px` radial error) away from the actual cursor.
2. **Excessive Controller Position Damping (`river-motion-controller.ts`):**
   - `posLerp = 1 - Math.exp(-safeDt * 8.5)` (`0.127` per 60Hz frame) left `87.3%` lag per frame, requiring ~15 frames (~250ms) to settle within `2px`, compounded by a slow `5.0` wake attack rate and a competing `uPointerNdc` Globe spin (`0.20 rad`) / tilt (`0.09 rad`) that pushed the Globe away from the cursor.
3. **Redundant Idle Uniform Writes (`river-particles-3d.tsx`):**
   - `uPointerNdc` and `uPointerWake` were written unconditionally every frame even when the pointer was idle and `uPointerWake` was already `0`.
