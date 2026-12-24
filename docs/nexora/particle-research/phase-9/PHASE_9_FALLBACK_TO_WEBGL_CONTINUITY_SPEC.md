# Phase 9 — Fallback-to-WebGL Continuity Specification

## 1. Visual Parity Contract
To ensure the user perceives a single continuous Particle Globe across SSR, hydration, and WebGL activation:
1. **Shared Geometry Source:** Both `RiverStaticFallback` and `RiverParticles3D` compute unit sphere coordinates via `computeGlobePoint(index, totalCount, layerId)` (`src/components/river/r3f/river-globe-geometry.ts`).
2. **Matching Orientation:** `projectGlobeDots()` uses `rotY = 0.42`, `tiltX = 0.24`; `createRiverLoadingState()` initializes `globeRotationRad = 0.42`.
3. **Matching Scale & Opacity at Handoff:** `formationProgress` starts at `0.88` (ramping `0.88 -> 1.0` in `GLOBE_FORMING`), avoiding the previous `0.24` scale-down snap.
4. **Calibrated SVG Density & Aura:**
   - Desktop (`>= 1024px`): `1050` projected points (`1095` `<circle>` nodes including `layer === 3` soft halos and `layer === 4` mist).
   - Tablet (`768px–1023px`): `720` projected points.
   - Mobile (`< 768px`): `600` projected points (`628` `<circle>` nodes).
   - Radial core aura: `0.24 -> 0.09 -> 0.025 -> 0` stopOpacity using `var(--nx-accent)`.
5. **Cross-Dissolve Timing:** `RiverStaticFallback` stays at `opacity: 1` until WebGL emits `onFirstVisibleFrame` (`visibleFramesRef >= 2`), then fades over `420ms` (`duration-[420ms] ease-out` matching `RiverRenderer`'s `420ms` `dismissTimerRef`).
