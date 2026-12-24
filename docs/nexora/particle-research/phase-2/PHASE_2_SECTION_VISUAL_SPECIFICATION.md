# Phase 2 — Section-by-Section Visual Specification

**Principle:** Modify only sections with verified visual gaps; preserve calibrated sections untouched.

| # | Section | Stage ID | Action | Visual Specification |
|---|---|---|---|---|
| 1 | **Hero** (`#top`) | `hero` | **Enhance Globe Interaction** | Keep diagonal River stream untouched (`centerX: 0.42`, `opacity: 0.72`). Add **Combined Wake** (Experiment A) on the initial Particle Globe (`radius * 0.72`, clamp `0.22 * radius`). |
| 2 | **How It Works** (`#how-it-works`) | `distribution` | **Keep Untouched** | Preserve 4-branch fan-out aligned to `[data-testid="workflow-step-01..04"]` (`p1-how-it-works.png`). |
| 3 | **Adaptive Intelligence** (`#adaptive-intelligence`) | `convergence` | **Keep Untouched** | Preserve smooth convergence behind Memory Control Inspector (`p1-adaptive.png`). |
| 4 | **AI Workspace** (`#workspace`) | `application` | **Refine Flow** | Apply subtle multi-frequency curl modulation (`Experiment B`, amplitude `<= 0.08` norm width) so peripheral twin streams curve organically without touching the compact workspace frame. |
| 5 | **Playground** (`#playground`) | `experimentation` | **Refine Flow** | Apply `expW`-weighted curl streamline curvature (`Experiment B`, amplitude `<= 0.14` norm width) + subtle layer phase offset to eliminate vertical lane stiffness (`p1-playground.png`). |
| 6 | **Pricing** (`#pricing`) | `clarity` | **Strictly Untouched** | Preserve `opacityMultiplier: 0.08`, `CLARITY_MAX_OPACITY_MULTIPLIER: 0.1`, `pointerInfluence: 0.0` (`p1-pricing.png`). |
| 7 | **Get Started & Footer** (`#get-started`, `footer`) | `continuation` | **Strictly Untouched** | Preserve `horizonT` horizontal flare and `footerFade` clean fade-out (`p1-footer.png`). |
