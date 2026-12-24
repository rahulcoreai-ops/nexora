# Phase 14 — Visual Interaction QA

## 1. Tested Interaction Scenarios (`phase14-verify.mjs`)
All scenarios executed in headed Chromium (`1440×900`, Metal GPU) with `0` console errors and `0` page errors:
- Slow circular sweep around Hero Globe (`p14-after-globe-hover-dark.png`, `p14-after-globe-hover-light.png`).
- Fast horizontal, vertical, and diagonal sweeps; sudden direction reversals; small center movements; boundary hovers; rapid stop; `pointerleave` + re-entry.
- Live viewport resize (`1440×900 -> 1280×800 -> 1440×900`) during interaction.
- Scrolling while moving mouse (`0px -> 320px -> 0px`).
- Wake parts smoothly right under the cursor without trailing lag or unstable jitter.
