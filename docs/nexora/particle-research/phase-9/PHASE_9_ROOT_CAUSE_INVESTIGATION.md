# Phase 9 — Root Cause Investigation: Globe First-Paint & Handoff Discontinuity

## 1. Problem Statement
On hard refresh, first-time entry, or direct navigation, users perceived two visually distinct Globes before the Globe-to-River morph:
1. An initial sparse, crisp-edged SVG dot Globe (`RiverStaticFallback`).
2. A sudden transition to a denser, brighter, scaled-down-then-expanding WebGL Particle Globe (`RiverParticles3D`) at a different rotation phase.

## 2. Verified Root Causes
Baseline capture against `next start` (`1440×900` & `390×844`, `phase9-baseline.json`) and source inspection identified three compounding root causes:

1. **Particle Density & Halo Mismatch (`src/components/river/river-fallback.tsx`):**
   - `DESKTOP_GLOBE_DOTS` originally projected only `520` particles (`494` rendered `<circle>` elements after skipping `layer === 4` Mist), `TABLET_GLOBE_DOTS` `340`, and `MOBILE_GLOBE_DOTS` `300`.
   - Each SVG dot was rendered as a hard-edged `<circle>` over a faint radial aura (`stopOpacity: 0.09`), creating a noticeably sparser silhouette than WebGL's `6,400` (`2,850` mobile) additive Gaussian halo particles.
2. **Initial Rotation Phase Jump (`src/components/river/river-loading-controller.ts`):**
   - `projectGlobeDots()` projected the SSR SVG Globe at `rotY = 0.42` (`tiltX = 0.24`), whereas `createRiverLoadingState()` initialized `globeRotationRad: 0`. At handoff, the WebGL Globe jumped by `-0.42 rad` relative to the SVG Globe underneath it.
3. **Formation Scale & Brightness Snap (`src/components/river/river-loading-controller.ts` & `src/components/river/river-renderer.tsx`):**
   - `createRiverLoadingState()` started `formationProgress` at `0.36` and `BOOTSTRAP -> GLOBE_FORMING` reset/clamped it to `0.24`, ramping `0.24 -> 1.0` over `560ms`. Meanwhile `RiverRenderer` started fading the SVG overlay (`320ms`) as soon as `onFirstVisibleFrame` fired, exposing the WebGL Globe mid-expansion (`~76%` scale, reduced formation alpha).

## 3. Resolution Summary
- Enriched `RiverStaticFallback` (`1050` desktop / `720` tablet / `600` mobile dots, including subtle `layer === 4` Mist dots, soft `layer === 3` anchor halos, and a `0.24 -> 0.09 -> 0.025 -> 0` radial aura) using a flat `renderSvgGlobeDots()` helper.
- Aligned `createRiverLoadingState()` to `globeRotationRad: 0.42` and `formationProgress: 0.88` (`0.88 + 0.12 * linear` in `GLOBE_FORMING`).
- Synchronized the SVG bootstrap cross-dissolve to `420ms` (`duration-[420ms]` and `420ms` dismiss timer in `RiverRenderer`).
