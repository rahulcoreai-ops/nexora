# NEXORA — Authentication Security Audit

## 1. Implemented Controls
- **Password Hashing:** `crypto.scryptSync` with random 16-byte per-user salts and `crypto.timingSafeEqual` verification.
- **Session Management:** HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production); raw passwords and OTPs are never stored in `localStorage`.
- **CSRF / Origin Protection:** `validateSameOrigin(request)` enforced on all state-changing `POST` endpoints.
- **Rate Limiting:** Sliding-window rate limits on `/api/auth/sign-in`, `/api/auth/sign-up`, `/api/auth/otp/send`, `/api/auth/otp/verify`, `/api/auth/verify-email` resend, and `/api/auth/forgot-password`.
- **Non-Enumerating Recovery & OTP:** `/api/auth/forgot-password` and `/api/auth/otp/send` return generic responses without revealing account existence.
- **OAuth PKCE & State:** Generates 32-byte `state` and `S256` PKCE challenge/verifier stored in `HttpOnly` cookies.

## 2. Production Deployment Prerequisites
Configure `AUTH_SESSION_SECRET`, a persistent database adapter (e.g., PostgreSQL/Prisma), `SMTP_HOST` or `RESEND_API_KEY`, and `GOOGLE_*` / `GITHUB_*` / `MICROSOFT_*` OAuth credentials before enabling live production authentication.
