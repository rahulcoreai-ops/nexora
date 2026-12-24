# Phase 23 — Regression Report

## 1. Static Analysis, Unit Tests & Production Build

- `npm run lint`: `0` errors (`3` pre-existing warnings in unrelated `navigation-menu.tsx` and `prompt-library-app.tsx`).
- `npm run typecheck`: `0` errors.
- `npm test` (Vitest): `9/9` test files, `74/74` tests passed (including single-dialog `toHaveLength(1)` and `auth-brand-showcase` absence assertions in `src/tests/auth.test.tsx`).
- `npm run build`: `next build` (Next.js 16.5.1 Turbopack) exited `0`.

## 2. Playwright E2E Suite (`npm run test:e2e -- --workers=1`)

- **Full Sequential Run:** `28 passed` (`1.3m` total, `0` failed, `0` skipped).
- **Test 26 (`NEXORA Authentication Modal...`):** Passed (`5.4s`), confirming single dialog instance (`toHaveCount(1)`), zero `auth-brand-showcase` elements (`toHaveCount(0)`), blurred backdrop, scroll lock/restore, bottom OAuth/OTP layout, direct `/auth/sign-in` & `/auth/sign-up` routes, `/dashboard` redirect, and mobile `390x844` responsiveness.
