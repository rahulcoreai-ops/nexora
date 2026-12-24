# NEXORA Phase 17 — Scroll Responsiveness Report

## 1. Trigger Calibration
- **Previous:** `amount: 0.15`, `rootMargin: "0px"` — required 15% of an 800px–1800px section (120px–270px) to enter the viewport before starting opacity fade from `0.001`.
- **Phase 17:** `rootMargin: "0px 0px 120px 0px"`, `threshold: 0.01`, `once: true` — triggers **120px before** the section reaches the viewport bottom edge and never resets on upward scroll.

## 2. Observed Scroll Behavior (`phase17-measure.mjs` & `phase17-verify.mjs`)
- `#how-it-works` (`rectTop: 921` on `1440×900`): immediately visible (`opacity: 1`) on load because it sits within `900 + 120 = 1020px`.
- Scrolling `#how-it-works` `60px` into the viewport: `opacity` is **`1`** (vs **`0.001`** before Phase 17).
- Time from scroll to full visibility: **`22 ms`** (vs **`336 ms`** before Phase 17).
- Fast continuous scroll down to footer and instant scroll back to top: `allRevealedDown: true`, `noneResetUp: true` across all 16 viewport/theme runs.
