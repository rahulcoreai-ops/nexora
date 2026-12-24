# PHASE 3 — PERSISTENCE AND DATABASE AUDIT

## 1. Current Storage Architecture
`src/lib/auth/store.ts` and `src/lib/dashboard/store.ts` store users, verification tokens, OTPs, password reset tokens, conversations, usage records, and notifications in `globalThis`-backed in-memory `Map` instances (`globalThis.__nexoraAuthStore`).

## 2. Operational Limitations (Not Production-Persistent)
- **Server Restarts:** All registered users, active OTPs, password reset tokens, and newly created conversations are lost on process restart.
- **Multiple Node Processes:** Separate worker processes maintain independent `globalThis` heaps and do not share auth state.
- **Serverless Deployments:** Ephemeral serverless instances (e.g., Vercel / Cloud Run) do not share in-memory `Map` state across invocations or cold starts, causing intermittent "account not found" or stale session lookup issues if multiple instances handle requests.
- **Production Persistence:** No relational or document database is currently connected in this repository.

## 3. Recommended Migration Path
When moving from preview/demo mode to persistent production storage:
1. Introduce a database adapter behind the existing `src/lib/auth/store.ts` and `src/lib/dashboard/store.ts` interfaces (preserving `hashPassword`, `verifyPassword`, and `signSessionToken` unchanged).
2. Store `users`, `email_verifications`, `otp_challenges`, `password_resets`, `conversations`, and `notifications` in a transactional database (e.g., PostgreSQL / Prisma or Drizzle) with unique index on normalized `email`.
3. Move rate-limiting (`rateLimitStore` in `src/lib/auth/security.ts`) to Redis or a shared store for multi-instance consistency.
4. Require `AUTH_SESSION_SECRET` (fail startup if omitted in production) instead of falling back to `EPHEMERAL_DEV_SECRET`.
