# Phase 20 — Regression Test Report

## 1. Static Analysis & Unit Tests

- `npm run lint`: `0` errors (`3` pre-existing warnings).
- `npm run typecheck`: `0` errors.
- `npm test` (Vitest): `9/9` test files, `73/73` tests passed.
- `npm run build`: `next build` (Next.js 16.5.1 Turbopack) exited `0`.

## 2. Playwright E2E Suite (`npm run test:e2e -- --workers=1`)

- **Full Suite Run:** `27 passed, 1 failed` (`1.2m` total).
  - **Test 26 (`NEXORA Authentication...`):** Passed (`5.0s`). Verified 6-card auto-shuffle, hover pause, identical `auth-panel` outer bounding-box height across `Password`, `Email OTP`, and `Create Account` (`<= 1px` delta), unauthenticated `/dashboard` redirect, and mobile responsiveness.
  - **Test 19 (`Phase 3.9: autoplays on viewport entry...`):** Timed out waiting for `data-demo-cycle="1"` in the full sequential run (`6.6s`).
- **Isolated Re-run (`npx playwright test -g "Phase 3.9" --workers=1`):** `1 passed (15.4s)`, confirming Test 19 passes in isolation without code changes.

## 3. 8-Viewport Dark & Light Browser QA (`phase20-qa.mjs`)

- **Runs:** `16` (`8` viewports × `2` themes).
- **Desktop (`1920x1080`, `1440x900`, `1280x800`, `1024x768`):** `754px` across all 4 modes (`password`, `otp`, `signup`, `forgot`), `overflow: false`, `errorCount: 0`.
- **Tablet & Mobile (`768x1024`, `430x932`, `390x844`, `360x780`):** Natural flow heights, `overflow: false`, `errorCount: 0`.
