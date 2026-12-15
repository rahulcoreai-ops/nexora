# Phase 3 — Root Audit & Baseline Diagnostic

**Date:** 2026-12-15  
**Scope:** Full audit of Phase 1 & Phase 2 River of Intelligence modules (`src/components/river/`), `src/app/page.tsx`, all marketing sections, `src/app/globals.css`, Vitest/Playwright suites, and captured desktop/mobile screenshots across Dark and Light themes.

---

## 1. Baseline Inspection Summary

### 1.1 Existing Architecture Reviewed
- `src/components/river/river-stage-config.ts`: Stage configs (`hero`, `distribution`, `convergence`, `application`, `experimentation`, `clarity`, `continuation`), viewport tiers, opacity caps (`CLARITY_MAX_OPACITY_MULTIPLIER = 0.10`).
- `src/components/river/river-spline.ts`: Normalized landmark normalization, `evaluateTrunkCenterX`, `evaluateFieldProfile`, `sampleRiverPoint`, `sampleActiveBranches`.
- `src/components/river/river-theme-atlas.ts`: Offscreen `24/32/48/64px` radial gradient sprite cache driven by `--nx-accent`, `--nx-accent-hover`, `--nx-bg`, `--nx-text-primary`.
- `src/components/river/river-landmarks.ts`: DOM `[data-river-stage]` measurement, footer top boundary, and desktop `workflow-step-01..04` column center capture.
- `src/components/river/river-pointer-field.ts`: Fine-pointer coordinate/velocity smoothing and bounded (`<= 18px`) C1 raised-cosine wake deflection.
- `src/components/river/river-particle-pool.ts`: Pre-allocated Structure-of-Arrays (`Float32Array` / `Uint8Array`) pool (`4600` desktop, `2000` tablet, `920` mobile).
- `src/components/river/river-particle-engine.ts`: 48-row viewport LUT + Canvas 2D sprite rendering.
- `src/components/river/river-canvas.tsx`: Fixed `z-0` viewport canvas driven by `motion/react` `useScroll` / `useVelocity` / `useSpring` / `useReducedMotion`.
- `src/app/page.tsx`, `src/app/globals.css`, and marketing sections: `[data-river-stage]` anchors mounted across all 7 narrative acts; translucent section veneers (`bg-nx-bg-secondary/28`, `bg-nx-bg-secondary/55`) allow the `z-0` canvas to read beneath `<main className="relative z-10">`, while `<footer>` uses opaque `bg-nx-bg-secondary` at `z-10`.

---

## 2. Root-Cause Findings (Visual, Kinetic & Technical)

### 2.1 Why Particles Still Look Scattered Rather Than a Cohesive River
1. **Viewport Dilution Across an `8,261px` Document:**  
   At `1440×900`, the viewport covers only `900 / 8261 ≈ 10.9%` of the document height. Out of `4,600` desktop pool particles, only `~500` fall inside the viewport at any moment (`~460` after `clarityKeep` culling).
2. **Strand Fragmentation in Multi-Branch Acts:**  
   `river-particle-engine.ts` uses `5` strands across *each* branch slot. In `How It Works` (`4` branches × `5` strands = `20` sub-strands), each sub-strand receives only `~23` particles across `900px` (`~39px` average spacing between dots), turning coherent streams into sparse dotted columns.
3. **Sub-Pixel Softness in `microDot` Sprites:**  
   Drawing a `24×24` radial gradient canvas at `3.8–7.2px` puts the opaque core (`0..0.28`) below `~1px` radius while most pixels fall in the fading outer skirt, causing micro-particles to read as soft dust motes instead of crisp luminous river points.
4. **Wide Cross-Scatter vs. Tight Braided Filaments:**  
   In `Adaptive Intelligence` (`convergence`) and `Hero`, `crossOffset` + `strandFrac` spread particles over `±90–120px`, weakening visual Gestalt continuity along the flow vector.

### 2.2 Section-by-Section Baseline Gaps (Compared to Reference & Motion Spec)
| Act | Baseline Observation (`1440px` / `390px`) | Root Cause |
|---|---|---|
| **01 · Hero (Source)** | Diagonal dot band enters top-left and crosses under workspace, but feels thin and lacks graceful S-curve sweep into How It Works. | `heroEnvelope` begins damping at `yEnd - 0.03` (`~0.07`), straightening the lower Hero trajectory before `#how-it-works`. |
| **02 · How It Works (Distribution)** | Aligns accurately over progress nodes `01`–`04`, but streams between/below cards appear sparse. | `4 × 5 = 20` sub-strands dilute per-strand particle spacing to `~39px`. |
| **03 · Adaptive Intelligence (Convergence)** | Reads as a wide column of scattered dots rather than a tight, structured central ribbon. | `flowWidth = 0.10` + `0.38` scatter keeps width too broad (`~150px`) and strands under-braided. |
| **04 · Workspace, Academy & Devices (Application)** | Two symmetric vertical bands (`-0.21`, `+0.21`) run straight down behind card interiors. | `DESKTOP_APPLICATION_OFFSETS` uses fixed symmetric values without gentle editorial asymmetry. |
| **05 · Playground (Experimentation)** | Looks nearly vertical with barely perceptible eddies. | `eddyR` (`14..40px`) is small relative to `localHalfWidthPx` and lacks localized vortex centering. |
| **06 · Pricing (Clarity)** | Cleanly quiet and legible (`alpha <= 0.08` Dark / `<= 0.05` Light). | Already meets readability targets; preserve strict caps. |
| **07 · Final CTA (Continuation)** | Appears as a faint vertical trickle in the center above `"Build better with AI"` rather than a horizontal horizon. | `continuationSpread` only fans `±0.12` and `evaluateFieldProfile` `bottomFade` dims `#get-started` prematurely. |
| **Mobile (`390px`) Hero** | Stream runs vertically down `x = 50%`, crossing behind Hero headline and paragraph text. | `evaluateTrunkCenterX` clamps mobile `weightedX` near `0.50` with small `±0.09` sweep. |

### 2.3 Missing Kinetic Feature: Attention-Aware Motion State Machine
- Phase 2 `river-canvas.tsx` runs at constant base speed (`0.0125/s` + scroll boost) regardless of user reading dwell.
- Missing explicit typed states for `ACTIVE_SCROLL`, `READING_IDLE` (1.5–2s -> smooth decay to ~15–20% drift), `EXTENDED_IDLE` (8–12s -> calm ambient drift + subtle breathing), `TAB_HIDDEN`, `REDUCED_MOTION`, and `SECTION_TRANSITION`.

### 2.4 Performance & Architecture Audit
- **What is worth keeping untouched:** Pre-allocated SoA `Float32Array` pool, `RiverThemeAtlasCache` sprite approach, `ResizeObserver` DOM landmark sync, `motion/react` imperative `useScroll`/`useVelocity`/`useSpring` reads, `MutationObserver` theme invalidation, and zero per-frame allocations (`0` long tasks `> 50ms`, `0 MB` heap growth in Phase 2 profiling).
- **What needs improvement:**
  - Extract explicit `river-art-direction.ts` config for independent Layer A/B/C/D tuning.
  - Tighten `microDot` sprite resolution (`16×16` high-contrast pinpoint core) and optimize per-particle LUT math so `~650–850` visible particles render inside `< 2ms` JS/Canvas time without dropping frame pacing.
  - Measure both **headless Playwright** and **normal headed Chrome** separately.

---

## 3. Proposed Phase 3 Changes & Measurable Acceptance Criteria

1. **Art-Direction Config (`river-art-direction.ts`):** Centralize Layer A/B/C/D size ranges, opacity curves, strand counts per branch mode, wave frequencies, and Dark/Light luminance balances.
2. **Cohesive Particle Body (`river-particle-pool.ts`, `river-particle-engine.ts`, `river-theme-atlas.ts`):**
   - Increase desktop pool to `6400` (`2800` tablet, `1100` mobile), yielding `~680–820` active viewport particles in Hero/Distribution (`<= 140` in Pricing).
   - Adapt strand count cleanly by branch count (`6` strands in 1-branch Hero/Convergence, `3` tight strands per channel in 4-branch Distribution, `4` per pathway in Application) so particle spacing along every active filament stays `~7–14px`.
   - Sharpen `microDot` sprite (`16×16`) for crisp luminous points; keep Layer B soft depth, Layer C sparse highlights, and Layer D subtle volumetric mist.
3. **Section Choreography Calibration (`river-spline.ts`, `river-particle-engine.ts`):**
   - Smooth Hero S-curve sweep behind workspace lower rim into How It Works.
   - Crisp 4-channel Distribution (`desktop`) / 2-channel (`tablet`) / 1-channel (`mobile` with gentle Hero text avoidance).
   - Tight braided Convergence in Adaptive Intelligence.
   - Asymmetric editorial pathways in Application (`Workspace` / `Academy` / `Devices`).
   - Distinct calm orbital eddies in Playground (`Experimentation`).
   - Whisper-quiet `Pricing` (`alpha <= 0.08` Dark / `<= 0.05` Light).
   - Wide, undulating horizontal particle horizon across `Final CTA` tapering cleanly to `0` at `<footer>`.
4. **Attention-Aware State Machine (`river-motion-state.ts`):**
   - Explicit typed states: `ACTIVE_SCROLL`, `READING_IDLE`, `EXTENDED_IDLE`, `TAB_HIDDEN`, `REDUCED_MOTION`, `SECTION_TRANSITION`.
   - Smooth exponential drift-rate transitions (`1.0x` idle -> `0.17x` after `1.8s` -> `0.06x` + subtle breathing after `9.5s`), never freezing abruptly.
5. **Acceptance Gates:**
   - All 7 viewports (`1440`..`360px`) visually inspected in Dark & Light themes.
   - All Vitest unit tests + Playwright E2E tests pass with `0` console errors/warnings and `0` horizontal overflow.
   - Real performance measured and reported separately for headless Chromium and headed Chrome.
