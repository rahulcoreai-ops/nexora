# Phase 3 — Visual Comparison Report

**Evidence Directory:** `/Users/apple/.gemini/antigravity/brain/83497727-30e4-4c26-9555-7423656cf4b1/scratch/phase3-qa/`

---

## 1. Side-by-Side Findings

| Comparison | Baseline | Experimental | Visual Verdict |
|---|---|---|---|
| **Globe Idle vs Hover vs Recovery** (`p3-globe-idle.png` -> `p3-globe-wake-hover.png` -> `p3-globe-recovery.png`) | Static tilt/glow only; no local parting | Clean localized parting + tangential swirl around `(510, 240)`; full recovery with zero detached particles | **Significant improvement** |
| **Playground River Flow** (`p3-river-baseline-playground.png` vs `p3-river-curl-playground.png`) | Tight, slightly vertical 3-branch lanes | Organic S-curve lateral flow across Playground | **Clear improvement** |
| **Pricing Clarity** (`p3-river-curl-pricing.png`) | `0.08` opacity clarity | Identical ultra-muted restraint (`clarityGuard` active) | **Preserved** |
| **Light Theme** (`p3-globe-light.png`, `p3-river-curl-light.png`) | Deep olive `NormalBlending` | Crisp high-contrast olive points on Ivory `#F6F7F3` | **Preserved** |
| **Mobile `390×844` DPR `1.0` vs `1.25`** (`p3-mobile-390-dpr1.png`, `p3-mobile-390-dpr125.png`) | `390×844` buffer | `487×1055` buffer | **Pass in emulation; physical device needed** |
