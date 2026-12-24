# NEXORA — Authentication Responsive & Theme QA

Verified via `auth-qa.mjs` in headed Chromium against production `next start` across all 8 required viewports in both Dark and Light themes (`16/16` runs):
- **Viewports:** `1920×1080`, `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×780`.
- **Metrics (16/16 Clean):**
  - `socialRowCount`: `3`
  - `socialSingleRow`: `true` (Google, GitHub, Microsoft aligned in one horizontal row on all 16 runs)
  - `overflow`: `false` on all 16 runs
  - `errorCount`: `0` on all 16 runs
- **Visual Inspection:** Inspected `auth-desktop-1440-dark.png`, `auth-desktop-1440-light.png`, `auth-tablet-768-dark.png`, and `auth-mobile-390-dark.png`: Dark mode closely matches the reference image, Light mode preserves Ivory/Olive contrast, and mobile prioritizes the authentication panel cleanly.
