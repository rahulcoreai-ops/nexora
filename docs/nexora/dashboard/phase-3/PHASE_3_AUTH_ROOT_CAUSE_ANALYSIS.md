# PHASE 3 — AUTHENTICATION ROOT-CAUSE ANALYSIS

## 1. Reported Symptom
Signing in with Rahul Karmakar's demo customer account (`rahul.coreai@gmail.com`) returned `"Invalid email address or password."` in the authentication modal.

## 2. Complete Flow Trace
We audited the full end-to-end authentication pipeline:
- `src/app/api/auth/sign-in/route.ts` (`POST`)
- `src/lib/auth/store.ts` (`authenticateWithPassword()`, `seedDemoCustomerAccount()`, `isDemoSeedAllowed()`, `createOtpChallenge()`, `normalizeEmail()`)
- `src/lib/auth/security.ts` (`hashPassword()`, `verifyPassword()`, `signSessionToken()`, `verifySessionToken()`)
- `src/lib/auth/session-cookie.ts` (`attachSessionCookie()`, `getServerSession()`)
- `src/components/auth/auth-modal-provider.tsx` & `src/components/auth/auth-panel.tsx`

## 3. Confirmed Root Causes
1. **Unchecked Demo Seed Failure (`src/lib/auth/store.ts`):**
   - `authenticateWithPassword()` called `seedDemoCustomerAccount()` for `rahul.coreai@gmail.com`, which requires `process.env.NEXORA_DEMO_USER_PASSWORD` (min 8 characters) and `isDemoSeedAllowed()`.
   - When `.env.local` was absent (no `.env*` files existed in the repository root) or when running in `NODE_ENV=production` without `NEXORA_ENABLE_DEMO_SEED=true`, `seedDemoCustomerAccount()` returned `{ seeded: false, reason: ... }`.
   - `authenticateWithPassword()` discarded that return value, looked up `usersByEmail.get("rahul.coreai@gmail.com")` (which was `undefined`), and returned `{ ok: false, code: "INVALID_CREDENTIALS", error: "Invalid email address or password." }` — masking an environment/initialization failure as invalid credentials.
2. **Missing Demo Seed on OTP Challenge (`createOtpChallenge()`):**
   - `createOtpChallenge()` did not call `seedDemoCustomerAccount()` for `rahul.coreai@gmail.com`, so Email OTP failed if attempted before any password sign-in.
3. **Modal Stayed Open After Login Navigation (`src/components/auth/auth-modal-provider.tsx`):**
   - `AuthModalProvider` is mounted in the root layout (`NexoraProviders`). After successful sign-in triggered `router.push("/dashboard")`, the modal remained mounted and open over `/dashboard` until we added a `pathname`-change close effect.
4. **Password Hashing & Verification Verification:**
   - `hashPassword()` and `verifyPassword()` in `src/lib/auth/security.ts` both use `crypto.scryptSync(..., salt, 64)` with `crypto.timingSafeEqual()`, and `normalizeEmail()` (`email.trim().toLowerCase()`) is consistent across seeding, lookup, and authentication. The crypto implementation itself was sound.
