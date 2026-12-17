# NEXORA — Phase 3.7 Implementation Plan

## Objective
Unify the visual lifecycle, perceptible 3D Globe motion, and organic River braid geometry across Desktop, Tablet, and Mobile inside the single existing `THREE.Points` GPU pipeline (`RiverRenderer -> RiverCanvas3D -> RiverParticles3D`) without altering layout or creating a second canvas.

---

## 1. Restore Visible 3D Globe Motion (`river-loading-controller.ts`, `river-shaders.ts`)
- **Controller Dwell & Angular Cadence (`river-loading-controller.ts`):**
  - Tune `DEFAULT_RIVER_LOADING_CONFIG` to `formationDurationMs: 740`, `minGlobeHoldMs: 1250` (giving ~`2.0 s` calm active orbital presence before morph, while preserving immediate `scrollBypassPx` interruptibility if the user scrolls).
  - Lift `globeRotationRad` angular speed to `0.56 rad/s` (forming), `0.68 rad/s` (active), and `0.85 rad/s` (morph unwind), plus steady `globePulseRad` cadence (`2.1 rad/s`).
- **Multi-Layer Differential Orbital Kinematics (`river-shaders.ts`):**
  - Replace single rigid `rotAngle` in both the `uMorphProgress <= 0.001` Globe fast-path and the `!isRiverActive` morph path with per-layer orbital angular velocities:
    - Core (`layer 0`): primary smooth spin + latitude traveling shimmer wave (`uTime * 2.1`).
    - Secondary (`layer 1`): gentle harmonic counter-drift (`-0.42 * uGlobeRotation + uTime * 0.34`) for internal volumetric parallax.
    - Foreground (`layer 2`): outer orbital sweep (`1.38 * uGlobeRotation + uTime * 0.24`).
    - Accent Sparks (`layer 3`): gliding meridional nodes along tilted orbital tracks (`1.18 * uGlobeRotation + 0.16 * sin(...)`).
  - Strengthen calm organic breathing (`0.055 * sin(...) + 0.018 * cos(...)`) and luminance wave gain (`0.38`).

## 2. Mobile–Desktop River Parity (`river-spline.ts`, `river-shaders.ts`, `river-section-config.ts`, `river-canvas-3d.tsx`)
- **Eliminate Mobile Flatline Collapse (`river-spline.ts`):**
  - In `evaluateTrunkCenterX`: allow a full natural S-curve across Hero & Mid-page on mobile (`weightedX` blend `0.62`, `heroSweep` `0.20`, `midMeander` `0.075`).
  - In `evaluateBranchOffset`: replace `0.006` flatline with smooth responsive mobile intertwined twin strands (`[-0.13, -0.04, 0.04, 0.13]` during Distribution/Application/Experimentation + traveling sinusoidal wave `0.032`) converging gracefully through Adaptive Intelligence & resting quietly behind Pricing.
  - In `evaluateFieldProfile`: lift mobile `flowWidth` scalar from `0.25` to `0.64` so mobile ribbons maintain visible volume without looking like a thin vertical line.
- **Unify Mobile Viewport Particle Density & Foreground Depth (`river-section-config.ts`, `river-canvas-3d.tsx`):**
  - Lift `RIVER_3D_QUALITY_PRESETS` mobile counts (`low: 2600`, `medium: 3400`, `high: 4000`), allow `mobile` tier to initialize at `"medium"` (`maxDpr: 1.25`, `enableForegroundLayer: true`) with hardware concurrency scaling (`<= 4` cores -> `0.8` trim) and adaptive auto-downgrade preserved (`RiverScene3D`).
  - Lift `river-shaders.ts` mobile playground eddy (`expW > 0.02`) to run scaled (`mix(1.0, 0.68, uIsMobile)`) rather than disabled, and preserve soft secondary braid dispersion on mobile (`uIsMobile` factor balanced).

## 3. Mobile & Tablet Globe Framing & Theme Contrast Parity (`river-globe-geometry.ts`, `river-fallback.tsx`, `river-shaders.ts`)
- Position Mobile Globe higher into the open upper-right Hero aperture (`centerWorldX: 1.15, centerWorldY: 3.15, radiusWorld: 0.78, globeAlphaScale: 0.78`) and match `MOBILE_GLOBE_DOTS` (`projectGlobeDots(300, 272, 206, 82)`) so it displays a crisp, luminous nano-sphere clear of Hero CTA buttons and main body paragraph.
- Lift mobile shader luminance (`themeGlobeScale` mobile dark `0.82`, light `0.62`) so Mobile matches Desktop visual presence across Dark (`#0B0D0C`/`#C7F36B`) and Light (`#F6F7F3`/`#526B2D`).

## 4. Verification Plan
- Build & run `next start -p 3100`, capture all 9 requested lifecycle stages across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×780`, Dark & Light themes, No-JS, Slow 3G, reduced motion, reload, rapid scroll, and WebGL failure/context-loss.
- Add automated regression tests verifying mobile/desktop lifecycle parity, observable Globe rotation delta over time, mobile River lateral spread (no single thin vertical line), zero blank frames, and zero console errors.
