# NEXORA Customer Dashboard — RBAC & Security Report

## 1. Server-Side Enforcement

- Every dashboard route (`/dashboard`, `/dashboard/chat/[id]`, `/dashboard/[section]`) and API route (`/api/dashboard/conversations`, `/api/dashboard/conversations/[id]`, `/api/dashboard/usage`) enforces `getServerSession()` from `src/lib/auth/session-cookie.ts`.
- Unauthenticated requests redirect to `/auth/sign-in?callbackUrl=...` (pages) or return `401 Unauthorized` (API routes).
- `src/lib/dashboard/store.ts` keys every conversation by `userId: session.sub` and rejects cross-user reads, edits, or deletes (`null` / `false` → `404 Not found`).
- Unknown `/dashboard/[section]` segments (including any admin route guesses) return `notFound()`.
- Customer `ProfileDropdown` contains zero administrative controls, and clients cannot alter roles via payloads.
