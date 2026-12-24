# PHASE 5 — AUTHENTICATION ROOT-CAUSE ANALYSIS

## 1. Reported Error
The Sign In modal displayed:
`"Demo account is not configured in this environment. Set NEXORA_DEMO_USER_PASSWORD in .env.local and restart the server."` (`DEMO_NOT_CONFIGURED`, HTTP `503`).

## 2. Root-Cause Evidence
1. **Missing `.env.local` in Project Root:**
   - Inspection of `/Users/apple/Desktop/NEXORA/` confirmed only `.env.example` existed; `.env.local` was absent.
   - `process.env.NEXORA_DEMO_USER_PASSWORD` and `process.env.AUTH_SESSION_SECRET` were both `UNSET` in the environment.
2. **Stale `next-server` Running on Port 3000:**
   - `lsof -i :3000` and `ps -p 830` showed an older `next-server (v16.5.1)` process running since `Thu Dec 24 16:37:38 2026` (over 3 hours prior to Phase 5), without `.env.local` loaded.
3. **Cross-Bundle Ephemeral Session Secret Risk (`src/lib/auth/security.ts`):**
   - When `AUTH_SESSION_SECRET` was omitted, `EPHEMERAL_DEV_SECRET` was generated at module scope rather than stored on `globalThis`, risking inconsistent HMAC verification across separate Next.js server bundles in development.

## 3. Resolution
- Created gitignored `/Users/apple/Desktop/NEXORA/.env.local` (`0o600`) with a randomly generated 32-byte hex `AUTH_SESSION_SECRET` and a documented `NEXORA_DEMO_USER_PASSWORD` slot (no hardcoded plaintext password).
- Hardened `src/lib/auth/security.ts` to store any ephemeral dev fallback on `globalThis.__nexoraEphemeralSessionSecret` and exported `isSessionSecretConfigured()`.
- Verified that once `NEXORA_DEMO_USER_PASSWORD` is configured in `.env.local` (or runtime env) and the server is restarted, Rahul's demo login, modal close, `/dashboard` navigation, and reload session persistence all succeed.
