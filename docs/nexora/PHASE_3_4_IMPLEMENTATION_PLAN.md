# NEXORA — Phase 3.4A: Implementation Plan

## 1. Design Decisions Summary

- **Single Shared System:** Extend `RiverParticles3D`, `river-gpu-resources.ts`, and `river-shaders.ts` rather than creating a second WebGL canvas, scene, or particle pool.
- **State Machine Outside React Render Loop:** Implement pure TypeScript `river-loading-controller.ts` (`BOOTSTRAP`, `INITIALIZING`, `GLOBE_FORMING`, `GLOBE_ACTIVE`, `READY_TO_MORPH`, `MORPHING_TO_RIVER`, `RIVER_ACTIVE`, `STATIC_FALLBACK`, `REDUCED_MOTION`) stepped imperatively alongside `useFrame` and exposed via refs + data attributes (`data-river-stage-state`, `data-morph-progress` milestone updates only).
- **Zero Attribute Overflow:** Map Globe source coordinates `(gx, gy, gz)` onto `BufferGeometry`'s existing `position` attribute and add 1 float attribute `aGlobeSeed` (`13` total vertex attributes `< 16` WebGL minimum guarantee).

---

## 2. File Execution Plan

### Files to Create
1. `src/components/river/river-loading-controller.ts`
   - Pure, deterministic, unit-testable state machine & readiness evaluator.
   - Tracks explicit transitions, monotonic timestamps, formation/morph progress easing (`[0..1]`), first-frame latch, visibility/focus handling, reduced-motion / fallback latching, and completion flag.
2. `src/components/river/r3f/river-globe-geometry.ts`
   - Pure deterministic spherical/layered coordinate generator (`generateGlobeSourcePositions` / `computeGlobePoint(index, count, layerId)`), Fibonacci lattice distribution + organic filament perturbation + 5-layer depth shells (`Mist` inner glow, `Core` crisp geodesic shell, `Secondary` helical meridians, `Foreground` subtle halo).
3. `src/tests/river-globe-morph.test.tsx`
   - Unit tests covering Globe coordinates determinacy, particle identity preservation, morph interpolation boundaries, loading state machine valid/invalid transitions, critical DOM readiness signals, reduced motion, fallback transitions, and GPU disposal.

### Files to Modify
1. `src/components/river/river-provider.tsx`
   - Hold SPA session completion state (`hasCompletedIntro`, `markIntroCompleted`) so internal navigation does not replay the Globe unnecessarily while full page reloads start cleanly.
2. `src/components/river/river-renderer.tsx`
   - Expose DOM data attributes / Reduced-Motion / Fallback hooks cleanly without regressing deferred Three.js loading or LCP.
3. `src/components/river/river-section-config.ts`
   - Add per-tier Globe framing profiles (`radiusDesktop`, `radiusTablet`, `radiusMobile`, `centerOffsetX`, `centerOffsetY`, `cameraZGlobe`, `mobileMistMaxSize`) to tune Hero balance & mobile fragment cost.
4. `src/components/river/r3f/river-gpu-resources.ts`
   - Populate `position` with deterministic Globe positions + `aGlobeSeed` attribute; tighten mobile Mist quad size to cut mobile fill-rate cost cleanly.
5. `src/components/river/r3f/river-shaders.ts`
   - Add `uFormationProgress`, `uMorphProgress`, `uGlobeRotation`, `uGlobePulse`, `uGlobeCenter`, `uGlobeRadius` uniforms.
   - Implement organic formation convergence -> quiet breathing sphere -> helical swirling stretch morph (`mix(globePos, riverPos, easedMorph)` with smooth offscreen downstream sweep) -> fast-exit `RIVER_ACTIVE` path (`uMorphProgress >= 0.999`).
6. `src/components/river/r3f/river-particles-3d.tsx`
   - Bind new uniforms imperatively on `useFrame`; gate `stepWakeTrail` and Globe trig smoothly by morph progress; stop Globe simulation work once `RIVER_ACTIVE` (`morphProgress >= 1.0`).
7. `src/components/river/r3f/river-camera-3d.tsx`
   - Smoothly interpolate between Globe centered framing (`[0, 0.05, cameraZGlobe]`) and scroll-driven River camera framing (`mix(globeCam, riverCam, smoothMorph)`), preserving subtle pointer parallax without touching DOM layout.
8. `src/components/river/r3f/river-scene-3d.tsx` & `river-canvas-3d.tsx`
   - Step `river-loading-controller`, emit first-valid-frame readiness signal after initial render, reflect `data-river-lifecycle` / `data-river-stage` on the host element only when discrete lifecycle state changes (never per-frame React re-renders).
9. `e2e/landing.spec.ts`
   - Extend Playwright suite with Phase 3.4 assertions covering non-blank initial paint, Globe formation/morph progression into `RIVER_ACTIVE`, scroll sync post-morph, rapid scrolling resilience, reduced-motion skip, WebGL fallback, refresh vs internal navigation behavior, Dark/Light themes, and 7 viewports.

---

## 3. Timing & UX Discipline

- **Formation + Active Hold:**
  - `GLOBE_FORMING`: `~520ms` (`uFormationProgress: 0 -> 1`, particles coalesce from subtle central cloud onto layered spherical shells).
  - Minimum showcase / readiness check: If page readiness signals (`Hero` present, `Nav` present, styles active, first 3D frame rendered) pass during or shortly after formation (~`350–450ms` calm spherical rotation showcase), advance immediately to `READY_TO_MORPH`.
  - Maximum safety ceiling (`MAX_READY_WAIT_MS = 2200ms`): Even if external/sub-resource signals stall, never deadlock on a loading screen.
  - Scroll override: If the user scrolls past `40%` of the Hero height while the Globe is forming/active, accelerate cleanly into `MORPHING_TO_RIVER` with zero scroll-jacking.
- **Morph (`MORPHING_TO_RIVER`):** `~1150ms` cubic-in-out eased sweep into `RIVER_ACTIVE` (`uMorphProgress = 1.0`).

---

## 4. Verification & Calibration Plan

- **Phase 3.4B–E:** Build modules cleanly, verify `lint`, `typecheck`, `vitest`.
- **Phase 3.4F:** Capture production screenshots in Headed Chrome across `GLOBE_FORMING`, `GLOBE_ACTIVE`, `MORPHING` (~25%, ~55%, ~85%), and `RIVER_ACTIVE` in Dark & Light themes plus Hero, How It Works, Adaptive, and `390×844` mobile; iterate visuals before benchmarking.
- **Phase 3.4G–H:** Run production `next start` benchmark (`1440×900`, `390×844`, `360×800`) comparing Phase 3.4 against Phase 3.3 baselines, verify Safari/Firefox availability honestly, run full `npm test` + `npm run test:e2e`, and deliver all five Phase 3.4 docs.
