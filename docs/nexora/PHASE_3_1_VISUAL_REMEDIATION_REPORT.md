# Phase 3.1 — Visual Remediation Report

**Date:** 2026-12-15  
**Scope:** Visual remediation of particle strand cohesion, Hero-to-How-It-Works continuity, Core/Secondary/Accent particle separation, and Dark/Light readability across `1440px`–`360px`.

---

## 1. Before vs. After Diagnosis (Phase 3 Baseline -> Phase 3.1 Remediated)

| Dimension | Phase 3 Baseline (`phase3-screenshots/`) | Phase 3.1 Remediated (`phase3-1-screenshots/`) | Root Fix Applied |
|---|---|---|---|
| **River Body Cohesion** | Random `strandNorm` (`r2`) + random `yNorm` jitter (`0.76`) produced clumping and `30–50px` gaps along filaments. | Sequential interleaved strand assignment (`coreSeq % 2`, `secSeq % 4`) + tight stratification (`0.40`) creates even ~`6–10px` cadence along Core filaments. | `river-particle-pool.ts` |
| **Visual Hierarchy (Core vs. Secondary)** | All 6 strands used identical `spreadRatio = 0.42`, `alpha`, and size curves, weakening the river spine. | Separated **A. Core Current** (`~65%`, `2` tight central strands, `4.2–6.8px`, `alpha 0.74–1.0`), **B. Secondary Strands** (`~22%`, `2–4` braided strands, `4.8–11.5px`, `alpha 0.24–0.50`), **C. Accent Sparks** (`~8%`, `7.8–12.6px` on Core), **D. Mist** (`~5%`, anchored on Core). | `river-art-direction.ts`, `river-particle-engine.ts` |
| **Sprite Crispness at 100% Scale** | `microDot` core radius (`0..0.34`) appeared sub-pixel soft at `3.4–6.2px` draw size. | Extended saturated pinpoint stop (`0..0.42`) and raised Light/Dark theme gains (`1.65` / `1.48`) so the river remains recognizable even at reduced full-page scale. | `river-theme-atlas.ts`, `river-art-direction.ts` |
| **Hero -> How It Works Continuity** | `distWeight` began splitting at `y = 0.055` behind the Hero workspace shell, creating visual disconnection at the section seam. | Delayed `distRise` (`smoothstep(distBand.yStart - 0.012, distBand.yStart + 0.042, y)`) so one unbroken Core Current passes beneath the Hero workspace and splits smoothly above the 4 workflow nodes. | `river-particle-engine.ts` |
| **Final CTA Horizon (`#get-started`)** | Looked narrow/vertical behind CTA card before footer fade fix. | Smooth `horizonT` flare spans `6%..94%` viewport width in an undulating horizontal wave underneath `"Build better with AI. Become better at AI."` and tapers cleanly to `0` at `<footer>`. | `river-particle-engine.ts` |

---

## 2. Multi-Viewport & Dual-Theme Screenshot Verification

Captured and visually inspected in Chromium / Headed Chrome from `next start` production build:
- **Desktop (`1440×900`, `1280×900`, `1024×768`):**
  - `dark-1440-hero.png` & `light-1440-hero.png`: Coherent diagonal stream enters top-left behind nav, curves smoothly behind the workspace preview without obscuring headline/CTAs, and stays clear of workspace copy.
  - `dark-1440-hero-to-how-it-works.png`: Unbroken river crosses the Hero floor glow seam and smoothly fans into 4 streams aligned with `STEP 01`–`04` nodes.
  - `dark-1440-how-it-works.png` & `light-1440-how-it-works.png`: 4 streams track card centers cleanly without flooding card body copy.
  - `dark-1440-adaptive.png` & `light-1440-adaptive.png`: 4 streams converge smoothly into a tight Core Current between the scope buttons and Memory Control Inspector.
  - `dark-1440-playground.png`, `dark-1440-pricing.png`, `dark-1440-final-cta.png`, `dark-1440-full.png`: Restrained Playground eddies, whisper-quiet Pricing readability, wide horizontal CTA horizon, and calm `<footer>`.
- **Tablet (`768×1024`):** `dark-768-how-it-works.png` maps cleanly into 2 paired vertical streams (`01/03` and `02/04`).
- **Mobile (`430×932`, `390×844`, `360×800`):** Single coherent vertical stream avoids overlapping Hero headline center and stays readable with zero horizontal overflow.

---

## 3. Automated Verification Status
- `npm run lint`: **Passed** (`0` errors, `0` warnings).
- `npm run typecheck`: **Passed** (`tsc --noEmit`).
- `npm test`: **Passed** (`4` files, `35` tests).
- `npm run build`: **Passed** (`next build`).
- `npm run test:e2e`: **Passed** (`13/13` Playwright Chromium tests across all 7 viewports, Dark & Light themes, motion states, pointer wake, and `prefers-reduced-motion: reduce`).
