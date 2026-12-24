# Phase 22 — Regression Report

## 1. Static Analysis, Unit Tests & Build

- `npm run lint`: `0` errors (`3` pre-existing warnings in unrelated `navigation-menu.tsx` and `prompt-library-app.tsx`).
- `npm run typecheck`: `0` errors.
- `npm test` (Vitest): `9/9` test files, `74/74` tests passed (including `AuthShell` centered test, `AuthModalProvider` + `AuthModal` test, and updated `FinalCtaSection` CTA `href` test).
- `npm run build`: `next build` (Next.js 16.5.1 Turbopack) exited `0`.

## 2. Playwright E2E Suite (`npm run test:e2e -- --workers=1`)

- **Full Sequential Run:** `28 passed` (`1.3m` total, `0` failed, `0` skipped).
- **Test 26 (`NEXORA Authentication Modal...`):** Passed (`4.6s`), covering Header `Sign In` modal launch on `/`, `aria-modal="true"`, body scroll lock, single horizontal social row below primary CTA, OTP/Password/Create Account/Forgot Password switching, Escape close & scroll unlock, Header `Start for Free` Create Account modal + Close button, direct `/auth/sign-up` and `/auth/sign-in` routes without split showcase, unauthenticated `/dashboard` redirect, and mobile `390x844` modal flow.
- **Test 23 (`Get Started Ecosystem showcase...`):** Passed (`8.5s`), verifying Header `Start for Free` opens the modal without leaving `#academy`.
