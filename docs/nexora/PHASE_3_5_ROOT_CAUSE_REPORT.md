# NEXORA — Phase 3.5A: Blank Background & Missing Globe Root-Cause Report

## 1. Reproduction Summary

Produced via `/Users/apple/.gemini/antigravity/brain/83497727-30e4-4c26-9555-7423656cf4b1/scratch/phase3-5-repro.mjs` against a clean production build (`npm run build` + `next start -p 3100`) in Headed Google Chrome across desktop fast load (`1440×900` dark), hard/warm reload, Slow 3G throttled network (`1.4 Mbps`, `180ms` RTT), and mobile Light theme (`390×844`).

### Observed Defect Timelines

| Scenario | Sample Window | Observed DOM & Visual Reality |
| --- | --- | --- |
| **First Visit (Desktop Dark, Fast)** | `t=0ms` (`elapsed: 106ms`) | `hostPresent: false`, `hasSvg: false`, `hasCanvas: false` (`Hero` already visible, River/Globe container missing). |
| **Hard / Page Reload (Desktop Dark)** | `reload-0` (`819ms`) -> `reload-150` (`1369ms`) | At `1369ms`, `RiverStaticFallback` unmounted (`hasSvg: false`), while `LazyRiverCanvas3D` stood in `INITIALIZING` at HTML default `canvasW: 300, canvasH: 150` (`repro-dark-desktop-fast-reload-t150.png`: **100% blank Hero background**). |
| **Slow 3G Network (Desktop Dark)** | `t=0..1828ms` & `t=2193..3806ms` | For `~1.8s` after navigation commit (`heroVisible: true`), `hostPresent: false`. From `2.19s` to `>3.8s` (`pre-r3f-fallback`), only faint dotted diagonal SVG lines appeared (`repro-dark-desktop-slow3g-t1000.png`) with **zero Particle Globe**. |
| **Mobile Light (`390×844`)** | `t=250ms` (`868ms`), `t=500ms` (`996ms`) | At `868ms` (`INITIALIZING`), fallback unmounted with `300×150` canvas (`repro-light-mobile-fast-t250.png`: **100% blank**). At `996ms` (`GLOBE_FORMING`), particles rendered barely perceptible faint smudges behind buttons (`repro-light-mobile-fast-t500.png`). |

---

## 2. Five Verified Root Causes

### Root Cause 1 — SSR & Pre-Hydration Renders `null` (`src/components/river/river-renderer.tsx:139-141`)
`RiverRenderer` returns `null` whenever `mounted === false` (evaluated via `useSyncExternalStore`). Consequently, server-rendered HTML contains zero River or Globe markup, leaving Hero without any particle or preloader backdrop until client JS downloads and hydrates (`~106ms–1828ms` depending on network speed).

### Root Cause 2 — Premature Fallback Removal Before First Drawn WebGL Frame (`src/components/river/river-renderer.tsx:160-177`, `river-canvas-3d.tsx`)
When `readyFor3D` switches `true` and the `next/dynamic` chunk resolves, `<RiverStaticFallback />` immediately unmounts and is replaced by `<RiverCanvas3D />`. However, `<Canvas>` still needs multiple frames to size from `300×150`, create the WebGL context, upload the `128×4` `DataTexture`, compile the GLSL `ShaderMaterial`, and execute the first visible draw call. During this window, the background is completely empty (`repro-dark-desktop-fast-reload-t150.png`, `repro-light-mobile-fast-t250.png`).

### Root Cause 3 — Static Fallback Draws Dotted River Lines Instead of a Globe (`src/components/river/river-fallback.tsx:29-50`)
Even when `RiverStaticFallback` renders during `pre-r3f-fallback` or slow networks (`repro-dark-desktop-slow3g-t1000.png`), its `<svg>` depicts two faint diagonal River paths (`opacity-40`), not a spherical nano-particle Globe matching the Phase 3.4/3.5 visual promise.

### Root Cause 4 — Zero-Alpha Entry Zone & Premature `firstFrameRendered` Signal (`src/components/river/r3f/river-shaders.ts:136`, `river-scene-3d.tsx:48-51`)
- `RiverScene3D` calls `markFirstFrameRendered()` on Frame 1 of `useFrame` regardless of pixel visibility.
- On Frame 1 of `GLOBE_FORMING`, `uFormationProgress` equals `0.0`, making `globeFormationFade = smoothstep01(0.02, 0.48, formEase) = 0.0`. Every particle draws with `vAlpha = 0.0`, extending the blank interval even after WebGL starts stepping.
- Additionally, `RiverParticles3D` initializes uniform defaults (`uFormationProgress: 1`, `uMorphProgress: 1`) mismatched against `0.0` before the first `useFrame` tick, and Light-theme mobile Globe luminance (`themeGlobeScale 0.44 * globeAlphaScale 0.54`) drops too faint to read reliably.

### Root Cause 5 — React StrictMode Disposed-Geometry Hazard (`src/components/river/r3f/river-particles-3d.tsx:85,148-152`)
Creating `BufferGeometry` inside `useMemo` and calling `geometry.dispose()` inside `useEffect` cleanup leaves the memoized `BufferGeometry` disposed when React 19 StrictMode (or Suspense re-renders in dev mode) double-invokes effect lifecycles, breaking WebGL particle buffer binding on subsequent mounts.

---

## 3. Acceptance Targets for Fix (Phase 3.5B–E)

1. Eliminate `if (!mounted) return null` so SSR HTML renders a lightweight deterministic SVG nano-particle Globe preloader at `t = 0ms`.
2. Keep the static Globe preloader visible over/behind `<RiverCanvas3D />` until WebGL reports **verified visible readiness** (sized canvas, active GL context, uploaded geometry & LUT, non-zero formation alpha `> 0.22`, and `>= 2` drawn animation frames), then cross-dissolve seamlessly with zero blank interval.
3. Move `BufferGeometry` allocation alongside `ShaderMaterial`/`DataTexture` creation in `useEffect` for StrictMode-safe resource ownership.
4. Preserve all Phase 3.4 Globe -> Morph -> River GPU interpolation, camera transition, pointer wake, Canvas 2D fallback, `prefers-reduced-motion` zero-Three.js payload, and desktop/mobile 60Hz performance.
