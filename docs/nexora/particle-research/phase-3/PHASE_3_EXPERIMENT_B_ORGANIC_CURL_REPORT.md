# Phase 3 — Experiment B: Organic Curl River Flow Report

**Route:** `/river-experiments/phase-3?experiment=curl-flow&stage=river`  
**Implementation:** `src/components/river/experiments/phase-3/experiment-curl-flow.ts`, `experiment-river-shaders.ts`

---

## 1. Implementation Details

- Added `GLSL_CURL_FLOW_BLOCK` inside `EXPERIMENT_VERTEX_SHADER` (`xNorm` computation).
- Weighted strictly by `appW` (`AI Workspace`, clamped `[-0.08, +0.08]`) and `expW` (`Playground`, clamped `[-0.14, +0.14]`), with a `clarityGuard` (`1.0 - smoothstep01(4.5, 5.4, row3D.w)`) and `footerFade` multiplier so `Pricing` (`clarity`) and `Footer` remain untouched.
- Layer-specific phase rates: `Core = 1.0`, `Secondary = 0.72`, `Foreground = 1.15`.

## 2. Visual & Performance Results (`1440×900`, Headed Chromium)

- **Screenshots:** `p3-river-baseline-playground.png`, `p3-river-curl-playground.png`, `p3-river-curl-pricing.png`, `p3-river-curl-light.png`.
- **Visual Observation:** Compared against `baseline`, `curl-flow` breaks the vertical lane stiffness in `Playground` into organic lateral S-curves across both Dark and Light themes while `Pricing` remains ultra-muted (`opacityMultiplier: 0.08`).
- **Measured `rAF` (`91` frames):** `16.53 ms` mean (`60.5 FPS`), `17.60 ms` P95, `17.70 ms` max, `0` frames `> 24 ms`, `0` frames `> 32 ms`, `0` console/page errors.

## 3. Acceptance & Rollback
- **Status:** **PASS** — Ready for Phase 4 integration candidate.
- **Rollback:** Isolated to `src/components/river/experiments/phase-3/`.
