# NEXORA — Phase 3.7 Root-Cause Report
**Unified Responsive Globe, Motion Restoration & Desktop–Mobile Visual Parity**

**Audit Date:** December 2026  
**Baseline:** Commit `00ded9e` + Phase 3.6 working tree (`verify-p36` / `audit-p37` captures in Headed Google Chrome on `next start -p 3100`)  
**UI Skills Applied:** `ui-skills-root`, `improve-ui`, `improve-animations` (`AUDIT.md`), `kemiljk/dxe-interrogate-animation`, `mengto/light-threejs-backgrounds`

---

## 1. Executive Findings

Visual captures across `1440×900` (Desktop) and `390×844` (Mobile) prove why Desktop and Mobile currently look like two unrelated effects and why the Globe preloader looks nearly motionless before morphing:

1. **Mobile River Explicitly Collapses All 4 Streams Into a Zero-Spread Vertical Centerline (`river-spline.ts`, `river-shaders.ts`):**
   - `evaluateBranchOffset` (`src/components/river/river-spline.ts:253-263`) short-circuits `if (tier === "mobile")` to return `Math.sin(y * 10 + safeTime * 0.7 + safeSlot) * 0.006` (`±2px` on `390px`), collapsing all 4 particle slots onto `x = 0.50`.
   - `evaluateTrunkCenterX` (`river-spline.ts:208-235`) damps horizontal curve excursion by `0.28` and clamps `midMeander` to `0.012`.
   - `evaluateFieldProfile` (`river-spline.ts:372-374`) multiplies mobile `flowWidth` by `0.25`, producing `localHalfWidthNorm ≈ 0.022` (~`8.5px` half-width in Hero). `river-shaders.ts:252` also disables Playground eddies (`&& uIsMobile < 0.5`).
   - Result (`mob390-river-hero.png`, `mob390-river-dist.png`): a narrow vertical dotted stripe down `x = 50%` instead of an organic S-curved, braided particle River.

2. **6× Mobile Per-Viewport Particle Starvation & Disabled Foreground Depth (`river-section-config.ts`, `river-canvas-3d.tsx`, `river-globe-geometry.ts`):**
   - `river-canvas-3d.tsx:90-91` pins `tier === "mobile"` to preset `"low"`, limiting total particles across the entire document to `1850` (down from `6400` on desktop), setting `maxDpr = 1`, and disabling `enableForegroundLayer: false`.
   - Because stacked mobile sections produce a taller normalized document (~`11,500px` vs ~`7,200px`), `viewSpanNorm` (`844 / docH`) drops to `~0.073`, leaving only **`~135` particles** simultaneously inside a mobile viewport compared to **`~800`** on desktop.
   - Simultaneously, `RIVER_GLOBE_TIER_PROFILES.mobile.globeAlphaScale` (`0.46`) multiplied by mobile shader attenuation (`0.66`) drops mobile Globe particle alpha to `0.304` vs `0.672` on desktop (`2.2×` dimmer) while hovering directly over Hero paragraph copy (`390×844` at `cy = 268`).

3. **Insufficient Globe Active Dwell Window & Rigid Layer Rotation (`river-loading-controller.ts`, `river-shaders.ts`):**
   - Measured Chrome DOM transitions (`audit-p37.json` -> `deskTransitions`):
     - `GLOBE_FORMING`: `1902 ms` -> `GLOBE_ACTIVE`: `2402 ms` (**500 ms** formation)
     - `READY_TO_MORPH`: `2770 ms` (**368 ms** active hold!) -> `MORPHING_TO_RIVER`: `2791 ms` -> `RIVER_ACTIVE`: `3962 ms`
   - With rotation velocities of `0.28–0.34 rad/s`, the Globe completes only **~0.25 radians (~14°)** of rotation across `~868 ms` before morph begins, overlapping the `320 ms` SVG fade.
   - In `river-shaders.ts:103-149`, every layer (`Core`, `Secondary`, `Foreground`, `Spark`) shares the same rigid `rotAngle = uGlobeRotation + sin(...) * 0.025`, minimal `±3%` breath (`0.03`), and subtle `0.24` wave pulse, making the Globe look nearly frozen during its brief hold.

---

## 2. UI Skills Audit Findings Applied

- **`dxe-interrogate-animation`:** Frame-by-frame timeline (`1902 ms -> 2770 ms -> 3962 ms`) exposes that the `GLOBE_ACTIVE` dwell is too brief (`368 ms`) to establish perceptible orbital motion before morph unwinding begins, and that desktop vs mobile diverge fundamentally once `uMorphProgress -> 1.0`.
- **`improve-animations` (`AUDIT.md`):** Restores continuous differential orbital velocity, `ease-out` / `ease-in-out` spatial transitions without mechanical bounce, interruptible scroll bypass (`scrollBypassPx` preserved), and intact `prefers-reduced-motion` static paths.
- **`light-threejs-backgrounds` & `improve-ui`:** Keeps mobile Globe positioned cleanly in the upper-right Hero aperture (`cx ≈ 276, cy ≈ 174, r ≈ 76` on `390×844`) so Headline/CTA contrast remains sharp while preserving full spherical luminosity on both Dark (`#0B0D0C` / `#C7F36B`) and Light (`#F6F7F3` / `#526B2D`) themes.
