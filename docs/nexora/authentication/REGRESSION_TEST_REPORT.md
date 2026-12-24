# NEXORA — Authentication Regression Test Report

## 1. Automated Checks
- `npm run lint`: **0 errors** (`3` pre-existing `@next/next/no-location-assign-relative-destination` warnings in `src/components/layout/navigation-menu.tsx` and `src/components/prompt-library/prompt-library-app.tsx`).
- `npm run typecheck` (`tsc --noEmit`): **0 errors**.
- `npm test` (`vitest run`): **9/9 test files, 73/73 tests passed**, including `src/tests/auth.test.tsx` (4 tests covering `scrypt` password hashing, HMAC-SHA256 session tokens, unverified account sign-in blocking, RBAC path resolution, non-enumerating password reset, and `AuthShell` + `AuthPanel` UI controls).
- `npm run build` (`next build`): **21/21 routes built cleanly** (including `/auth/sign-in`, `/auth/sign-up`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/verify-otp`, `/dashboard`, and all `/api/auth/*` endpoints).

## 2. Playwright E2E Suite
- `npm run test:e2e -- --workers=1`: **27/28 passed** (`1.4m`):
  - **Test 26 (`NEXORA Authentication...`)**: Passed (`1.3s`), verifying unauthenticated `/dashboard` → `/auth/sign-in` redirect, split-screen layout, single-row 3-button social auth bar, Sign In / Create Account / Forgot Password switching, zero role selectors, and `390×844` mobile layout with zero overflow.
  - **Unrelated flaky Test 18 (`AI Workspace showcase sits after Adaptive Intelligence...`)**: Failed once on `workspace-showcase-app` `data-demo-status="idle"` timeout (`3000ms`), unrelated to Authentication.
