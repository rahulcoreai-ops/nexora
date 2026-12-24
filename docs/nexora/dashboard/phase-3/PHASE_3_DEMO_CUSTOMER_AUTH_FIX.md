# PHASE 3 — DEMO CUSTOMER AUTH FIX

## 1. Changes Implemented
- **`src/lib/auth/store.ts`:**
  - `authenticateWithPassword()` now inspects the return value of `seedDemoCustomerAccount()` when `email === "rahul.coreai@gmail.com"` and `!usersByEmail.has(email)`.
  - If seeding fails (e.g., `NEXORA_DEMO_USER_PASSWORD` missing or `NODE_ENV === "production"` without `NEXORA_ENABLE_DEMO_SEED=true`), it logs a secret-free server diagnostic (`console.warn("[auth] Demo customer initialization unavailable:", seedResult.reason)`) and returns `{ ok: false, code: "DEMO_NOT_CONFIGURED", error: "Demo account is not configured in this environment. Set NEXORA_DEMO_USER_PASSWORD in .env.local and restart the server." }`.
  - `createOtpChallenge()` now also calls `seedDemoCustomerAccount()` when `email === "rahul.coreai@gmail.com"` and the user is not yet in `usersByEmail`.
- **`src/app/api/auth/sign-in/route.ts`:**
  - Maps `DEMO_NOT_CONFIGURED` to HTTP `503` (Service Unavailable), `EMAIL_NOT_VERIFIED` to `403`, and `INVALID_CREDENTIALS` to `401`.
- **`.env.example`:**
  - Added a template documenting `AUTH_SESSION_SECRET`, `NEXORA_DEMO_USER_PASSWORD`, and optional `NEXORA_ENABLE_DEMO_SEED` without any hardcoded credentials.

## 2. Preserved Behavior
- Demo customer account: **Rahul Karmakar** (`rahul.coreai@gmail.com`), role `student`, `emailVerified: true`, `Free Explorer`.
- Plaintext passwords are never stored, hardcoded, or logged.
- Normal registration (`createPendingAccount`) and login flows remain unaffected.
