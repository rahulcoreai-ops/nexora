# NEXORA — Phase 3.4: Intelligent Particle Globe -> River Morph Report

## 1. Unified Architecture Summary

Phase 3.4 extends NEXORA's single R3F `THREE.Points` GPU pipeline into a continuous **Particle Globe -> Swirling Stretch Morph -> River of Intelligence** experience with zero duplicate WebGL canvases, zero second React animation loop, and zero per-frame React state updates:

- **Shared Particle Geometry (`src/components/river/r3f/river-gpu-resources.ts`, `src/components/river/r3f/river-globe-geometry.ts`):**
  - Repurposes the existing `position` (`vec3`) attribute on `createRiverParticleGeometry()` to store deterministic Golden-Angle Fibonacci 3D Globe coordinates (`computeGlobePoint`, `populateGlobeAttributes`) across 5 concentric organic shells (`AtmosphericMist` interior `0.22..0.60`, `Core` tilted geodesic shell `0.91..1.03`, `Secondary` meridian shells `0.72..1.08`, `AccentSpark` mantle highlights `0.96..1.07`, `Foreground` orbital halo `1.07..1.25`).
  - Adds a single float attribute `aGlobeSeed` (`13` total vertex attributes, safely under WebGL's minimum `16` guarantee).
- **GLSL Vertex Shader Morph (`src/components/river/r3f/river-shaders.ts`):**
  - Adds uniforms `uFormationProgress`, `uMorphProgress`, `uGlobeRotation`, `uGlobePulse`, `uGlobeCenter`, `uGlobeRadius`, `uGlobeAlphaScale`, and `uIsDark`.
  - **Pure Globe Fast-Path (`uMorphProgress <= 0.001`):** Computes formation easing (`cubic ease-out` staggered per `aGlobeSeed`), axial rotation (`~14°` tilt), gentle breathing radius pulsation, and meridional intelligence pulse while skipping all 4 LUT texture fetches and wake loops.
  - **Swirling Morph (`0 < uMorphProgress < 1`):** Staggers each particle smoothly (`morphEase = smoothstep(delay, 1.0, uMorphProgress)`), sweeps it along helical arcs into exact `uSplineLut` River destinations for viewport-visible particles, pours downstream particles smoothly off the bottom Hero edge without mid-screen disappearance, and smoothly fades non-viewport particles as `morphEase -> 1.0`.
  - **Steady River Fast-Path (`uMorphProgress >= 0.999`):** Immediately returns from offscreen vertex culling (`relY < -0.07 || relY > 1.07`) and runs the exact calibrated Phase 3.3 River shader with zero lingering Globe cost.
- **Smooth Camera Framing Transition (`src/components/river/r3f/river-camera-3d.tsx`):**
  - Interpolates smoothly (`morphEase`) from centered Globe framing (`RIVER_GLOBE_TIER_PROFILES[tier]`) into section-aware scroll/parallax River framing without altering Hero DOM layout.

---

## 2. Loading & Readiness State Machine (`src/components/river/river-loading-controller.ts`)

| State | Entry Condition | Behavior |
| --- | --- | --- |
| `BOOTSTRAP` | Initial SSR / pre-hydration | Renders zero-dependency `RiverStaticFallback` (`pre-r3f-fallback`), Hero/Nav interactive immediately. |
| `INITIALIZING` | Client mounted (`isHydrated`) | Awaits deferred `next/dynamic` R3F + `onCreated` `webglReady`; jumps straight to `RIVER_ACTIVE` if pre-scrolled past `scrollBypassPx` (`260px`). |
| `GLOBE_FORMING` | `webglReady` confirmed | Emits `firstFrameRendered` on initial `useFrame` tick; particles coalesce (`520ms` nominal) onto spherical shells. |
| `GLOBE_ACTIVE` | `formationProgress >= 1` | Slow rotation + breathing meridian pulse until `isCriticalReadinessSatisfied` (or `maxReadyWaitMs = 2200ms` safety ceiling) + `minGlobeHoldMs` (`360ms`). |
| `READY_TO_MORPH` | Critical DOM + 1st frame ready | Locks target morph duration (`1150ms` normal, `650ms` if user scrolls early). |
| `MORPHING_TO_RIVER` | Immediately after `READY_TO_MORPH` | Drives `uMorphProgress: 0 -> 1` and camera interpolation continuously; freezes cleanly if tab hidden. |
| `RIVER_ACTIVE` | `morphProgress >= 1` | Stops all Globe formation/rotation simulation; marks `spaIntroCompleted` so internal navigation does not replay unnecessarily. |
| `STATIC_FALLBACK` | WebGL unavailable / `webglcontextlost` | Switches cleanly to existing Canvas 2D River (`RiverOfIntelligenceCanvas`). |
| `REDUCED_MOTION` | `(prefers-reduced-motion: reduce)` | Bypasses Three.js download and animated Globe/morph entirely (`REDUCED_MOTION` static backdrop). |

---

## 3. Visual Calibration Findings (Dark, Light & Mobile)

Initial live captures revealed two issues resolved in Phase 3.4F calibration:
1. **Light-Theme Density Accumulation:** With `NormalBlending` in Light theme (`#F6F7F3`), overlapping concentric Globe particles darkened Hero text regions when using full River alpha gains. Applying a dedicated `themeGlobeScale` (`0.44` Light / `0.78` Dark) plus finer nano-particle Globe sizing (`0.72` desktop / `0.64` mobile) produced refined sage/olive filaments in Light theme (`p34-light-1440x900-2-globe-active.png`) and rich chartreuse depth in Dark theme (`p34-dark-1440x900-2-globe-active.png`) without obscuring `"Work with AI. Grow with AI."`.
2. **Hero & Mobile Optical Framing:** Centered desktop Globe offset (`centerWorldX: 0.14`, `radiusWorld: 1.78`) balances the gap between Hero copy and Workspace mockup, while mobile (`radiusWorld: 0.92`, `centerWorldY: -0.18`, `globeAlphaScale: 0.54`) leaves CTA buttons crisp with `0px` horizontal overflow across `390×844` and `360×800`.

### Measured Live Transition Timeline (Headed Chrome `next start`)
- **Dark `1440×900`:** `GLOBE_FORMING` -> `GLOBE_ACTIVE` (`+899ms`) -> `READY_TO_MORPH` -> `MORPHING_TO_RIVER` -> `RIVER_ACTIVE` (`+1652ms` morph completion; total `5770ms` cold headless start including JS download).
- **Light `1440×900`:** `GLOBE_FORMING` (`1208ms`) -> `GLOBE_ACTIVE` (`1918ms`) -> `MORPHING_TO_RIVER` (`2585ms`) -> `RIVER_ACTIVE` (`4218ms`).
- **Mobile `390×844`:** `GLOBE_FORMING` (`970ms`) -> `GLOBE_ACTIVE` (`1470ms`) -> `MORPHING_TO_RIVER` (`1852ms`) -> `RIVER_ACTIVE` (`3020ms`).
- Console Errors & Warnings across all three captures: `0` errors, `0` warnings.
