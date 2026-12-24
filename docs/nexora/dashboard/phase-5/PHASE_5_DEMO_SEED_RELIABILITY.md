# PHASE 5 — DEMO SEED RELIABILITY

## 1. Execution Path Verified
`Sign In Modal` → `POST /api/auth/sign-in` → `authenticateWithPassword()` → `seedDemoCustomerAccount()` → `hashPassword()` → `globalThis.__nexoraAuthStore.usersByEmail` → `verifyPassword()` → `signSessionToken()` → `attachSessionCookie()` (`nexora_session`) → `/dashboard`.

## 2. Reliability Properties
- **Idempotency:** `seedDemoCustomerAccount()` checks `usersByEmail.get(email)` first and returns `{ seeded: true, created: false, user }` without regenerating the existing `passwordHash` or creating duplicates (verified in `src/tests/auth.test.tsx`).
- **Email Normalization:** `normalizeEmail()` (`email.trim().toLowerCase()`) is applied consistently across seeding, password auth, and OTP challenge creation.
- **Clear Failure Distinction:** Missing `NEXORA_DEMO_USER_PASSWORD` or disabled production seed returns `DEMO_NOT_CONFIGURED` (`HTTP 503`); wrong password returns `INVALID_CREDENTIALS` (`HTTP 401`).
- **Boundary Preserved:** `src/data/demo/demo-dataset.json` contains customer profile and demonstration data only — zero passwords.
