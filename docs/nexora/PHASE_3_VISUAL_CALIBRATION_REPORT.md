# Phase 3 — Visual Calibration Report

**Date:** 2026-12-15  
**Scope:** Multi-viewport (`1440px` to `360px`) & dual-theme (`Dark` Obsidian `#0B0D0C` / `#C7F36B` and `Light` Ivory `#F6F7F3` / `#526B2D`) calibration of the River of Intelligence particle engine.

---

## 1. Art-Direction & Particle Hierarchy (`river-art-direction.ts`)

Each particle stratum was tuned independently via `RIVER_ART_DIRECTION` (`src/components/river/river-art-direction.ts`):

| Stratum | Share | Size Range (CSS px) | Alpha Range | Scatter Weight | Visual Role |
|---|---|---|---|---|---|
| **Layer A — River Body (`LAYER_MICRO`)** | ~70% | `3.4–6.2px` | `0.62–1.00` | `0.08` | Crisp `16×16` `microDot` pinpoint stream forming the coherent braided filaments |
| **Layer B — Depth Particles (`LAYER_MID`)** | ~19% | `8.5–16.5px` | `0.22–0.46` | `0.44` | Softer `48×48` `softTrail` bokeh particles adding dimensional river volume |
| **Layer C — Accent Sparks (`LAYER_SPARK`)** | ~6% | `8.0–13.5px` | `0.74–1.00` | `0.06` | Sparse `32×32` `coreSpark` pinpoint highlights with gentle sinusoidal breathing |
| **Layer D — Atmospheric Mist (`LAYER_MIST`)** | ~5% | `52–86px` | `0.06–0.11` | `0.09` | Restrained `64×64` `ambientNode` volumetric aura without replacing particles |

### Pool Scaling & Adaptive Strand Density
- **Pool Sizes:** `6400` (`desktop`), `2800` (`tablet`), `1150` (`mobile`), scaled by `0.78x` when `navigator.hardwareConcurrency <= 4`.
- **Adaptive Filament Count (`strandsByBranchCount`):** Uses `6` strands in single-trunk acts (`Hero`, `Convergence`), `4` strands per channel in twin-pathway `Application`, `3` tight strands per channel in 4-way `Distribution` and 3-eddy `Experimentation`, and `3` strands on `mobile`. This keeps per-strand particle spacing coherent across both 1-channel and 4-channel sections.

---

## 2. Section-by-Section Choreography Verified in Browser Screenshots

1. **Act 01 — Hero (`#top`, `1440px`, `1280px`, `1024px`, `390px`, `360px`):**  
   Enters from the upper-left behind navigation, sweeps diagonally between the Hero copy/CTAs and the tilted 3D `.nx-glass-shell` workspace preview, and flows smoothly out beneath the lower glass rim into How It Works. On `390px`/`360px` mobile, the single stream tracks gently off-center past Hero copy (`mobileHeroCalm = 0.52`) before centering for the timeline.
2. **Act 02 — How NEXORA Works (`#how-it-works`, `1440px`, `768px`):**  
   Smoothly divides from the central trunk into 4 card-aligned particle streams locked via DOM measurements (`workflow-step-01..04`) on desktop, and 2 paired vertical streams (`01/03`, `02/04`) on `768px` tablet.
3. **Act 03 — Adaptive Intelligence (`#adaptive-intelligence`, `1440px`):**  
   The 4 streams converge smoothly back inward into one tight braided current passing between the scope selector column and Memory Control Inspector without obscuring text.
4. **Act 04 — Workspace, Academy & Devices (`#workspace`, `#academy`, `#devices`, `1440px`):**  
   Separates into 2 asymmetric editorial pathways (`DESKTOP_APPLICATION_OFFSETS = [-0.24, -0.24, 0.16, 0.16]`) connecting the interactive Workspace and Academy sections cleanly behind frosted cards.
5. **Act 05 — Playground (`#playground`, `1440px`):**  
   Organizes into 3 calm elliptical orbital eddies framing the Original vs Improved Prompt and Variation comparison panels.
6. **Act 06 — Pricing (`#pricing`, `1440px`):**  
   Density and opacity attenuate sharply (`clarityKeep`, `opacityMultiplier <= 0.10`, zero pointer wake) so plan tiers, entitlements, and CTAs remain unobstructed.
7. **Act 07 — Final CTA & Footer (`#get-started` -> `<footer>`, `1440px`):**  
   Fans smoothly outward across `6%..94%` of viewport width into a wide undulating horizontal particle horizon (`horizonT`) underneath the Final CTA card, then tapers cleanly to `0` at `<footer>`.

---

## 3. Dual-Theme & Readability Verification
- **Dark Theme (`#0B0D0C`):** Crisp `#f6ffe0` / `#d5f995` / `#c7f36b` core micro-particles with soft moss halos (`#8fb846`), catching Liquid Glass bottom rims without neon glare.
- **Light Theme (`#F6F7F3`):** Restrained `#405522` / `#526B2D` olive-sage particles with `themeLuminanceGain.light = 1.58` compensating for Ivory ground contrast while keeping `#171B17` typography effortless to read across all sections.
- **Residual Notes:** No purple, blue, pink, or rainbow hues; zero horizontal overflow across all 7 tested viewports (`1440px`..`360px`); zero console errors or warnings.
