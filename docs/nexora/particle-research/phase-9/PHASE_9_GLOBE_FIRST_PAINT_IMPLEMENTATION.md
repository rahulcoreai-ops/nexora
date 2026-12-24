# Phase 9 — Globe First-Paint Implementation

## 1. Modified Production Files
1. `src/components/river/river-fallback.tsx`
   - Added `halo: boolean` to `SvgGlobeDot` and retained `layer === 4` Mist particles as soft large-radius low-opacity circles (`o: 0.045–0.10`).
   - Updated `DESKTOP_GLOBE_DOTS` (`1050`), `TABLET_GLOBE_DOTS` (`720`), `MOBILE_GLOBE_DOTS` (`600`).
   - Added shared helper `renderSvgGlobeDots()` returning a flat `<circle>` array (avoiding `<g>` wrapper DOM overhead).
   - Upgraded `nx-globe-glow-{lg,md,sm}` radial gradients to 4-stop `0.24 -> 0.09 -> 0.025 -> 0` and expanded aura radii (`168`, `188`, `90`).
   - Updated overlay transition class to `duration-[420ms] ease-out`.
2. `src/components/river/river-loading-controller.ts`
   - Initialized `createRiverLoadingState()` with `formationProgress: 0.88` and `globeRotationRad: 0.42`.
   - Updated `BOOTSTRAP -> GLOBE_FORMING` clamp and `GLOBE_FORMING` progression to `0.88 + 0.12 * linear`.
3. `src/components/river/river-renderer.tsx`
   - Synchronized `handleFirstVisibleFrame` `dismissTimerRef` timeout from `320ms` to `420ms`.

## 2. Preserved Architecture
- Single persistent `<Canvas>` and `THREE.Points` particle system unchanged.
- `river-shaders.ts`, `river-particles-3d.tsx`, `river-globe-geometry.ts`, `canvas-2d` fallback, and `reduced-static` fallback untouched.
