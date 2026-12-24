# PHASE 3 — AUTHENTICATION SECURITY AUDIT

## 1. Cookie & Session Controls
- **Cookie Name:** `nexora_session` (`src/lib/auth/session-cookie.ts`).
- **Flags:** `httpOnly: true`, `sameSite: "lax"`, `secure: process.env.NODE_ENV === "production"`, `path: "/"`.
- **Token Integrity:** HMAC-SHA256 signed payload (`signSessionToken` / `verifySessionToken` in `src/lib/auth/security.ts`) using `crypto.timingSafeEqual()` and server-side expiration checks (`exp`).

## 2. Password & Secret Hygiene
- Passwords hashed with `crypto.scryptSync(password, salt, 64)` and 16-byte random hex salt, verified with `crypto.timingSafeEqual()`.
- Demo password is read strictly from `process.env.NEXORA_DEMO_USER_PASSWORD`; never hardcoded in source, tests, or logs.
- `toPublicUser()` strips `passwordHash` from all API and store return values.

## 3. Origin, Rate Limiting & RBAC
- `validateSameOrigin()` enforces origin checks on `POST /api/auth/sign-in`.
- `checkRateLimit()` throttles sign-in attempts per normalized email (`10` attempts per `10` minutes).
- `resolveServerAssignedRole()` assigns roles server-side (`student` for demo customer; `aspirant` default for sign-ups; `admin` only via `NEXORA_ADMIN_EMAILS`). Client payloads cannot escalate roles.
- Demo seeding is blocked when `NODE_ENV === "production"` unless `NEXORA_ENABLE_DEMO_SEED === "true"`.
