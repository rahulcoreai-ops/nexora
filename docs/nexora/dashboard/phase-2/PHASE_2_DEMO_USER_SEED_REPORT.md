# PHASE 2 — DEMO USER SEED REPORT

## 1. Account Specification
- **Full Name:** Rahul Karmakar
- **Email:** `rahul.coreai@gmail.com`
- **Role:** `student` (Customer RBAC; zero admin permissions)
- **Email Verification:** `true`
- **Subscription:** `Free Explorer`

## 2. Credential Handling
- The demo password is never hardcoded in source code, fixtures, migrations, logs, or documentation.
- `seedDemoCustomerAccount()` in `src/lib/auth/store.ts` reads `process.env.NEXORA_DEMO_USER_PASSWORD` and hashes it using `hashPassword()` from `src/lib/auth/security.ts`.
- Only the resulting `passwordHash` is stored in the in-memory auth store; plaintext passwords are never logged or returned.

## 3. Environment Guardrails
- `isDemoSeedAllowed()` in `src/lib/auth/store.ts` and `isDemoDashboardSeedAllowed()` in `src/lib/dashboard/store.ts` allow seeding only when `NODE_ENV !== "production"` or `NEXORA_ENABLE_DEMO_SEED === "true"`.
- In `playwright.config.ts`, `NEXORA_ENABLE_DEMO_SEED: "true"` is set exclusively on the E2E `webServer.env` so `next start` E2E verification can exercise the real sign-in flow while standard production builds remain unseeded by default.

## 4. Seed Script
- `src/scripts/seed-demo-customer.ts` exports `runDemoCustomerSeed()` for idempotent CLI and programmatic execution.
- Verified via `src/tests/dashboard.test.tsx`: repeated runs produce the same user and dataset without duplication, and `passwordHash` is never exposed.
