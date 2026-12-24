# NEXORA Phase 16 — Responsive and Theme QA Report

## 1. 8-Viewport Dark/Light Matrix (`phase16-academy-qa.mjs` against `next start`)
Verified across all 8 required viewports (`1920×1080`, `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×780`) in both Dark and Light themes (`16/16` runs):
- `cardCount`: `6` on all 16 runs
- `promptLibHref`: `"/prompt-library"` on all 16 runs
- `overflow`: `false` (`scrollWidth <= innerWidth + 1`) on all 16 runs
- `errorCount`: `0` on all 16 runs

## 2. Responsive Pose Calibration
- **Desktop (`>=1024px`):** `DESKTOP_POSES` (`x: -188` to `+238`, `scale: 1.0 → 0.61`, `opacity: 1.0 → 0.48`).
- **Tablet (`640px–1023px`):** `TABLET_POSES` (`x: -154` to `+198`, `scale: 1.0 → 0.60`, `opacity: 1.0 → 0.47`).
- **Mobile (`<640px`, tested down to `360px`):** `MOBILE_POSES` (`x: -104` to `+130`, `scale: 1.0 → 0.59`, `opacity: 1.0 → 0.46`) — compact, legible, zero clipping, zero horizontal overflow.

## 3. Visual Inspection
Inspected `academy-desktop-1440-dark.png`, `academy-desktop-1440-light.png`, `academy-tablet-768-dark.png`, and `academy-mobile-390-dark.png`: all 6 cards, Muted Chartreuse foreground highlight, and Obsidian/Ivory Liquid Glass surfaces render cleanly.
