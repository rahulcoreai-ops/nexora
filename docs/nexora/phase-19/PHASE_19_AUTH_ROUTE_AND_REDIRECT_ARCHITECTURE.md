# NEXORA Phase 19 — Auth Route & Redirect Architecture

## 1. Protected & Auth Redirect Flows
- **Unauthenticated `/dashboard` (`src/app/dashboard/page.tsx`):** Redirects to `/auth/sign-in?callbackUrl=/dashboard`.
- **Callback URL Sanitization (`sanitizeCallbackUrl` in `src/lib/auth/types.ts`):** Rejects external URLs (`https://...`), protocol-relative URLs (`//...`), backslash paths, and `/auth/*` loop paths.
- **Post-Sign-In / Post-OTP (`POST /api/auth/sign-in`, `POST /api/auth/otp/verify`):** Validates `callbackUrl` via `sanitizeCallbackUrl` and falls back to `resolveDashboardPathForRole(user.role)` (`/dashboard?view=<role>`).
- **Post-Sign-Up (`AuthPanel`):** Redirects to `/auth/verify-email?email=<encoded>` without granting an authenticated session.
- **Already-Authenticated Users (`/auth/sign-in`, `/auth/sign-up`):** Server Components check `getServerSession()` and redirect safely to `callbackUrl ?? resolveDashboardPathForRole(session.role)` without redirect loops.
