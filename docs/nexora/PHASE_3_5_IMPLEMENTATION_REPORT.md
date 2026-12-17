# NEXORA — Phase 3.5: Implementation Report

## 1. Objective

Eliminate all blank-background intervals identified in [PHASE_3_5_ROOT_CAUSE_REPORT.md](file:///Users/apple/Desktop/NEXORA/docs/nexora/PHASE_3_5_ROOT_CAUSE_REPORT.md) and establish a true progressive enhancement pipeline:

`SSR SVG Particle Globe Bootstrap -> R3F 3D Particle Globe -> Swirling GPU Morph -> Production River of Intelligence`

preserving one shared `THREE.Points` GPU renderer, Canvas 2D fallback, CSS tokens, and DOM section architecture.

---

## 2. Production Fixes Applied

### A. Immediate Non-Blank SSR SVG Particle Globe Bootstrap (`src/components/river/river-fallback.tsx`, `src/app/globals.css`)
- Removed `if (!mounted) return null;` from `src/components/river/river-renderer.tsx`.
- Implemented `variant="globe-bootstrap"` inside `RiverStaticFallback`, projecting deterministic 3D Golden-Angle Fibonacci sphere coordinates via `computeGlobePoint()` into responsive `<svg>` layers (`320` desktop, `220` tablet, `165` mobile particles) with a soft edge-free `<radialGradient>` accent halo and CSS `@keyframes nx-globe-bootstrap-breathe` (disabled natively under `@media (prefers-reduced-motion: reduce)`).
- Preserved `variant="river-static"` for `prefers-reduced-motion: reduce` and post-intro SPA remount transitions.

### B. Atomic Swap & Gapless Cross-Dissolve (`src/components/river/river-renderer.tsx`)
- Replaced anonymous `next/dynamic` render gating with an explicit idle-deferred `import("@/components/river/r3f/river-canvas-3d")` state swap (`LoadedCanvas3D`), atomically transferring `data-testid="river-of-intelligence-canvas"` from `RiverStaticFallback` to `<LoadedCanvas3D />` in a single React commit (`0` duplicate testId frames, `0` missing frames).
- Kept `RiverStaticFallback` mounted visually over/alongside `<LoadedCanvas3D />` (`opacity-100`) until `onFirstVisibleFrame()` fires, then faded cleanly (`transition-opacity duration-300`, `320ms` dismiss timer).

### C. StrictMode-Safe Resource Ownership & Verified First Visible Frame (`src/components/river/r3f/river-particles-3d.tsx`, `river-scene-3d.tsx`, `river-canvas-3d.tsx`)
- Moved `createRiverParticleGeometry(count)` out of `useMemo` directly into `useEffect([count])`, disposing the exact geometry instance allocated by that effect and initializing `<points visible={false} />` only once both `geometry` and `ShaderMaterial` + `DataTexture` exist cleanly.
- Initialized `uFormationProgress` and `uMorphProgress` uniforms from `controllerStateRef.current` inside `useEffect` (removing `1.0` flash mismatches).
- Gated `onFirstVisibleFrame()` on 6 explicit runtime conditions:
  1. `pointsRef.current` and `geometryRef.current` valid (`position.count > 0`)
  2. `ShaderMaterial` compiled & attached
  3. `128×4` `DataTexture` LUT uploaded (`lutUploadedRef === true`)
  4. Active non-lost WebGL context (`!ctx.isContextLost()`)
  5. Canvas resized from default `300×150` to `>= 70%` viewport dimensions (`>= 280px`)
  6. Non-zero particle visibility (`morphProgress >= 1 || formationProgress >= 0.22`) across `>= 2` drawn animation frames.
- Stabilized `onFallbackRequired`, `onCanvasMountChange`, and `markFallback` inside refs in `river-canvas-3d.tsx` so `markIntroCompleted()` context updates never unbind `webglcontextlost` / `webglcontextrestored` event listeners.

### D. Non-Zero Initial WebGL Globe Alpha (`src/components/river/river-loading-controller.ts`, `river-shaders.ts`)
- Started `GLOBE_FORMING` at `formationProgress = 0.24` (progressing `0.24 -> 1.0`) and lifted vertex shader `globeFormationFade` baseline (`0.42 + 0.58 * smoothstep01(0.0, 0.55, formEase)`), plus Light Mobile calibration (`themeGlobeScale = 0.64`, `mobile.globeAlphaScale = 0.66`).

---

## 3. Files Modified

- `src/app/globals.css`
- `src/components/river/river-fallback.tsx`
- `src/components/river/river-renderer.tsx`
- `src/components/river/river-loading-controller.ts`
- `src/components/river/r3f/river-globe-geometry.ts`
- `src/components/river/r3f/river-shaders.ts`
- `src/components/river/r3f/river-particles-3d.tsx`
- `src/components/river/r3f/river-scene-3d.tsx`
- `src/components/river/r3f/river-canvas-3d.tsx`
- `src/tests/river-globe-morph.test.tsx`
- `e2e/landing.spec.ts`
