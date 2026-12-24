# PHASE 2 — CUSTOMER ISOLATION & SECURITY REPORT

## 1. Per-User Isolation
- Every conversation, usage summary, and notification lookup in `src/lib/dashboard/store.ts` is keyed by `session.sub`.
- `ensureDemoSeededForUser(userId)` seeds demo data **only** when `userId === DEMO_CUSTOMER_ID` and `isDemoDashboardSeedAllowed()` is true.
- `/api/dashboard/notifications` (`GET` and `PATCH`) authenticates the server session cookie and scopes reads and mark-as-read mutations strictly to `session.sub`.

## 2. Role & Credential Safety
- Demo user role is fixed to `student` (`Account Type: Customer`). Zero admin controls exist in the UI or API.
- `NEXORA_DEMO_USER_PASSWORD` is read from environment variables at runtime, hashed via `hashPassword()` in `src/lib/auth/security.ts`, and never returned in API responses or tests (`passwordHash` leak assertions pass in `src/tests/dashboard.test.tsx`).
- `isDemoSeedAllowed()` and `isDemoDashboardSeedAllowed()` block demo seeding in `NODE_ENV === "production"` unless `NEXORA_ENABLE_DEMO_SEED === "true"` is explicitly set.

## 3. Verified Security Checks
- `src/tests/dashboard.test.tsx` validates cross-user isolation, production seed blocking, `student` role enforcement, `emailVerified: true`, and absence of `passwordHash` exposure.
