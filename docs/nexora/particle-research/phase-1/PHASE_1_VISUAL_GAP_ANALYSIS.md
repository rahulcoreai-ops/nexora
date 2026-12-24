# Phase 1 — Visual Gap Analysis

**Evidence Base:** Headed Chromium captures (`river-stage-globe.png`, `river-stage-morph.png`, `river-stage-river-hero.png`, `river-stage-light.png`, `river-mobile-globe.png`, `river-mobile-river.png`, `p1-how-it-works.png`, `p1-adaptive.png`, `p1-workspace.png`, `p1-playground.png`, `p1-pricing.png`, `p1-footer.png`).

---

## 1. Section-by-Section Visual Inspection

| Section | Observed Visual Quality | Identified Gap |
|---|---|---|
| **Initial Refresh / Globe** (`river-stage-globe.png`) | Volumetric chartreuse sphere with 23° equatorial condensation and clear Hero text contrast. | No localized cursor-parting wake on the sphere (`stepWakeTrail` gated to `morphProgress >= 0.35`). |
| **Globe-to-River Morph** (`river-stage-morph.png`) | Swirling diagonal stream unwinding from the sphere using the same `THREE.Points` pool. | Morph duration (`1050 ms`) + `minGlobeHoldMs` (`1050 ms`) makes full Hero sequence take `~6–9s` after refresh. |
| **Hero River** (`river-stage-river-hero.png`) | Crisp diagonal chartreuse current framing the workspace preview. | None (strong composition). |
| **How It Works** (`p1-how-it-works.png`) | 4-branch fan-out aligns cleanly with the 4 step columns. | None. |
| **Adaptive Intelligence** (`p1-adaptive.png`) | Smooth convergence behind Memory Control Inspector. | None. |
| **AI Workspace** (`p1-workspace.png`) | Restrained twin-stream density keeps the compact workspace legible. | Slight verticality in left/right periphery. |
| **Playground** (`p1-playground.png`) | Subtle 3-branch flow + orbital eddies. | Strands appear somewhat vertical behind the wide comparison card; richer organic lateral curvature would improve flow continuity. |
| **Pricing** (`p1-pricing.png`) | Ultra-muted (`opacityMultiplier: 0.08`) for crisp table/card readability. | Intentional and effective. |
| **Footer** (`p1-footer.png`) | Horizontal horizon flare above footer, fading cleanly before footer links. | Intentional and effective. |
| **Light Theme** (`river-stage-light.png`) | Deep olive (`#526b2d`) with `NormalBlending` remains clearly visible without washing out `#F6F7F3`. | None. |
| **Mobile (`390×844`)** (`river-mobile-globe.png`, `river-mobile-river.png`) | Shared Globe -> River lifecycle works cleanly with `0` overflow. | `maxDpr = 1` slightly softens point crispness on high-DPI mobile screens. |
