# Phase 21 — Regression Test Report

## 1. Static Analysis, Unit Tests & Production Build

- `npm run lint`: `0` errors (`3` pre-existing warnings in unrelated `navigation-menu.tsx` and `prompt-library-app.tsx`).
- `npm run typecheck`: `0` errors.
- `npm test` (Vitest): `9/9` test files, `73/73` tests passed (including updated `src/tests/auth.test.tsx`).
- `npm run build`: `next build` (Next.js 16.5.1 Turbopack) exited `0`.

## 2. Playwright E2E Suite (`npm run test:e2e -- --workers=1`)

- **Full Suite Run:** `27 passed, 1 failed` (`1.4m`).
  - **Test 26 (`NEXORA Authentication...`):** Passed (`4.9s`). Verified 6-card auto-shuffle, hover pause, `auth-alternative-section` positioned below the primary `Sign In` CTA, `Use Email OTP instead` / `Use Password instead` switching, identical `auth-panel` outer bounding-box height across Password, Email OTP, and Create Account (`<= 1px` delta), unauthenticated `/dashboard` redirect, and mobile `390x844` responsiveness.
  - **Unrelated Flaky Test — Test 18 (`AI Workspace showcase sits after Adaptive Intelligence...`):** Timed out waiting for `data-demo-status="playing"` (`3.7s`) during the 28-test sequential run.
- **Isolated Re-run (`npx playwright test -g "AI Workspace showcase sits after Adaptive Intelligence" --workers=1`):** Passed `1/1` in `3.9s` (`5.7s` total), confirming no regression.
