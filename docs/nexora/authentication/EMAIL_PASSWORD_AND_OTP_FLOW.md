# NEXORA — Email, Password & OTP Flow

## 1. Email + Password (`POST /api/auth/sign-in`)
- Passwords hashed with Node.js `crypto.scryptSync` + 16-byte random salt and verified with `crypto.timingSafeEqual`.
- Rate-limited (`10` attempts per `10` minutes per email).
- Rejects unverified accounts (`403 EMAIL_NOT_VERIFIED`) and transitions the user to the email verification view.
- Sets an HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` session cookie (`nexora_session`, 12h default or 30d when `Keep me signed in` is checked).

## 2. Email OTP (`POST /api/auth/otp/send` & `/api/auth/otp/verify`)
- Generates a 6-digit numeric OTP via `crypto.randomInt`, stores only its SHA-256 hash (`10` minute TTL, max `5` attempts).
- `/api/auth/otp/send` checks `isEmailTransportConfigured()` and returns `503 EMAIL_TRANSPORT_NOT_CONFIGURED` when `SMTP_HOST` / `RESEND_API_KEY` is missing, never simulating delivery.
- `/api/auth/otp/verify` verifies the OTP server-side before issuing a session cookie.
