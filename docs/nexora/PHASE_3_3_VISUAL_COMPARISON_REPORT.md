# NEXORA — Phase 3.3: Visual Comparison & Calibration Report

## 1. Purpose

This report documents the visual audit and iterative calibration performed after migrating `/` (`src/app/page.tsx`) from Canvas 2D to React Three Fiber 3D (`RiverCanvas3D`), comparing production captures at identical scroll positions, themes, and DOM states (`/` R3F 3D vs `/?river=2d` Canvas 2D fallback) in Headed Google Chrome (`AMD Radeon Pro 5300M`).

---

## 2. Initial Audit -> Calibration Fixes Applied

Inspecting the first production R3F captures alongside `/?river=2d` revealed four visual gaps that were calibrated before finalizing Phase 3.3:

1. **Fragment Core / Halo Integrated Luminance Gap:**
   - **Observed Issue:** With `coreMask = smoothstep(0.52, 0.0, r)` and `haloMask = exp(-r * r * 3.6)`, R3F Core particles appeared thinner and fainter than Canvas 2D's radial gradient stamps, while Light theme (`NormalBlending`, `alphaGain = 0.92`) looked overly muted.
   - **Calibration Applied (`river-shaders.ts`, `river-gpu-resources.ts`):** Broadened `coreMask` to `smoothstep(0.64, 0.0, r)`, softened halo falloff (`exp(-r * r * mix(2.7, 1.9, isMist))`), raised `RIVER_3D_THEME_PALETTES.dark.alphaGain` to `1.38` (`#c7f36b` / `#fbfff0` / `#98c24a`) and `light.alphaGain` to `1.34` (`#526b2d` / `#263511` / `#6e8747`), and adjusted `themeBoost` (`1.65` dark / `2.02` light).
2. **Mobile Vertical Stream Sparsity (`390×844` / `360×800`):**
   - **Observed Issue:** At `850` mobile particles spanning an `~11,000px` mobile document with `mobileHeroCalm = 0.58`, only ~65 particles fell inside the `844px` mobile Hero viewport, reading as isolated points.
   - **Calibration Applied (`river-section-config.ts`, `river-shaders.ts`):** Raised mobile budgets (`low: 2,100`, `medium: 2,600`, `high: 3,000`; desktop `3,200 / 5,400 / 7,600`) and adjusted `mobileHeroCalm` to `0.86`. Because offscreen vertices are culled in the vertex shader (`relY < -0.07 || relY > 1.07`), fragment overdraw remains bounded while mobile Hero reads as a continuous delicate current behind UI typography.
3. **Final CTA (`#get-started`) Horizon Compression:**
   - **Observed Issue:** Adjacent to `clarity` (Pricing low density/opacity), `horizonStart` faded up too late right before `footerFadeStart` quenched all particles, muting the Final CTA horizontal horizon in Dark & Light themes.
   - **Calibration Applied (`river-shaders.ts`, `river-gpu-resources.ts`):** Added `horizonLift = smoothstep01(0.05, 0.72, horizonT)` lifting `stageOpacity` smoothly across the CTA band and shifted `footerFadeStart` to `footerStartNorm - 0.008`, restoring a wide horizontal horizon beneath the CTA card while keeping `<footer>` calm.
4. **Post-LCP Dynamic Loading Seam:**
   - **Observed Issue:** Without a `loading` component on `next/dynamic`, switching from `pre-r3f-fallback` to `LazyRiverCanvas3D` briefly unmounted the backdrop element during chunk download.
   - **Fix (`river-renderer.tsx`):** Added `<RiverStaticFallback>` directly to `next/dynamic(..., { loading })`, eliminating DOM mount gaps and preventing layout/backdrop flicker.

---

## 3. Section-by-Section Visual Verification (`1440×900` Headed Chrome)

| Act / Section | Dark Theme (`#0B0D0C` / `#C7F36B`) | Light Theme (`#F6F7F3` / `#526B2D`) | Continuity & Readability Notes |
| --- | --- | --- | --- |
| **Act 01 — Hero (`#top`)** | Broad organic diagonal stream sweeps cleanly behind the tilted 3D workspace preview (`3d-dark-hero-1440.png`), clearly showing tight core grains, softer secondary braids, foreground Z-parallax highlights, and soft mist. | Crisp restrained olive/sage particle hierarchy (`3d-light-hero-1440.png`) sweeping diagonally from upper center behind workspace card. | Hero headline (`Work with AI. Grow with AI.`), CTAs, and workspace typing demo remain high-contrast and legible. |
| **Hero -> How It Works Transition** | Continuous particle flow bridges below Hero badges smoothly into the 4 workflow progress nodes (`3d-dark-hero-to-how-transition-1440.png`). | Smooth directional fan-out without reset or seam. | Particles do not restart or snap across section boundaries. |
| **Act 02 — How It Works (`#how-it-works`)** | Four coherent particle streams align below the 4 green progress nodes (`3d-dark-how-it-works-1440.png`), weaving subtly down behind STEP 01–04 cards. | Clean olive stream ribbons align under each card column (`3d-light-how-it-works-1440.png`). | Card copy and interactive "Execute" demo remain completely clear. |
| **Act 03 — Adaptive Intelligence (`#adaptive-intelligence`)** | Four outer channels visibly converge diagonally into a central trunk (`3d-dark-adaptive-intelligence-1440.png`) with Z-depth pull (`cameraZOffset: -0.25`). | Coherent converging olive strands behind Memory Control Inspector cards. | Memory Control buttons and code sample text stay uncrowded. |
| **Act 04 — Workspace / Academy / Devices** | Twin asymmetric pathways pass behind the workspace interactive frame (`3d-dark-workspace-1440.png`). | Editorial restrained background streams. | Preserves card legibility and 3D tilt aesthetics. |
| **Act 05 — Playground (`#playground`)** | Stream weaves into restrained local orbital swirls behind prompt comparison deck (`3d-dark-playground-1440.png`). | Controlled light olive eddies without random scatter. | Keeps Baseline / Coach Revised comparison sharp. |
| **Act 06 — Pricing (`#pricing`)** | Very quiet restrained luminosity (`opacityMultiplier: 0.07` LUT profile, `zDepthSpan: 0.35`), protecting Free Explorer and AI Plus text (`3d-dark-pricing-1440.png`). | Near-invisible subtle background whisper in Light theme. | CTAs and comparison items maintain full WCAG legibility. |
| **Act 07 — Final CTA (`#get-started`) & Footer** | Stream flares horizontally across the CTA card band and fades cleanly to calm obsidian above the footer (`3d-dark-final-cta-1440.png`). | Crisp olive particle horizon beneath CTA card transitioning smoothly into calm ivory footer (`3d-light-final-cta-1440.png`). | Distinct horizontal horizon vs vertical/diagonal Hero flow. |

---

## 4. Responsive Viewport Matrix Verification

All 7 required viewports rendered with **`0px` horizontal overflow** (`scrollWidth - clientWidth === 0`) and clean typography/workspace visibility:

| Viewport | Overflow (px) | Quality / Layout Verified |
| --- | --- | --- |
| `1440 × 900` | `0` | Desktop Hero + 4-branch distribution (`high` preset, DPR ≤ 1.5) |
| `1280 × 900` | `0` | Desktop Hero + workflow alignment intact |
| `1024 × 768` | `0` | Compact desktop split cleanly aligned (`3d-dark-hero-1024x768.png`) |
| `768 × 1024` | `0` | Tablet paired distribution + stacked Hero (`medium` preset, `3d-dark-hero-768x1024.png`) |
| `430 × 932` | `0` | Large mobile single coherent vertical current |
| `390 × 844` | `0` | Standard mobile delicate centered stream + full-page flow (`3d-dark-hero-390x844.png`, `3d-dark-fullpage-390x844.png`) |
| `360 × 800` | `0` | Narrow mobile verified readable with `low` preset (`2,100` particles, DPR `1.0`, `3d-dark-hero-360x800.png`) |

---

## 5. Aesthetic Verdict: R3F 3D vs Canvas 2D

- **Visual Improvement:** On equivalent Hero, How It Works, Adaptive Convergence, and Final CTA captures, the R3F 3D renderer adds genuine **perspective depth separation** (soft foreground bokeh passing across the camera plane, crisp high-frequency core strands in mid-Z, and distant mist in negative Z), subtle 3D orbital eddies in Playground, and smoother GPU sub-pixel Gaussian anti-aliasing without the subtle stair-stepping of integer 2D sprite stamps during slow idle drift.
- **Brand Restraint Preserved:** Uses exclusively NEXORA Dark (`#0B0D0C` / `#C7F36B`) and Light (`#F6F7F3` / `#526B2D`) tones with zero purple, blue, pink, neon bloom, or distracting orbs.
