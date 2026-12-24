# Phase 25 — Sign In & Sign Up Regression Report

## 1. Automated & Visual Verification Across Modes

- **Sign In — Password (Dark & Light):** Unified 4-method row (`Google | GitHub | Microsoft | Email OTP`), `14px` gap to security footer, zero horizontal line beneath buttons.
- **Sign In — Email OTP (Dark):** Preserved email, active `Email OTP` button state, zero horizontal line beneath buttons.
- **Create Account (Dark & Light):** Full Name, Email, Password + strength meter, Confirm Password, Terms checkbox, `Create Account →` CTA, 3 OAuth buttons, `14px` gap to security footer, zero horizontal line beneath buttons.

## 2. Regression Test Assertions Added

- `src/tests/auth.test.tsx`: Asserts `auth-security-footer` `className` does not contain `border-t`.
- `e2e/landing.spec.ts` (Test 26): Asserts `getComputedStyle(el).borderTopWidth === "0px"` on `auth-security-footer`, `borderBottomWidth === "0px"` on `auth-alternative-section`, and `>= 12px` vertical gap between `auth-social-row` and `auth-security-footer`.

## 3. Suite Results

- `npm run lint`: `0` errors (`3` pre-existing warnings).
- `npm run typecheck`: `0` errors.
- `npm test`: `9/9` files, `74/74` tests passed.
- `npm run build`: Exited `0`.
- `npm run test:e2e -- --workers=1`: `27 passed, 1 failed` (`1.9m`). Test 26 (Authentication Modal) passed (`10.8s`); unrelated Test 23 (`Get Started Ecosystem showcase...`) had a `5.78` vs `>= 6` orbital delta flake in the sequential run and passed `1/1` (`11.7s`) on isolated re-run.
