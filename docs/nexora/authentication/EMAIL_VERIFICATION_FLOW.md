# NEXORA — Email Verification Flow

## 1. Sign-Up & Pending State (`POST /api/auth/sign-up`)
- Validates Full Name, Email, Password (min 8 chars + strength indicator), Confirm Password, and Terms & Privacy Policy acceptance.
- Creates the account with `emailVerified: false` and generates a 32-byte opaque verification token stored as a SHA-256 hash (`24h` TTL).
- Never grants an authenticated session upon sign-up.

## 2. Verification & Resend (`POST /api/auth/verify-email` & `/auth/verify-email`)
- Dedicated verification screen displays clear instructions, token verification input, and a `Resend verification email` button with a 60-second client cooldown + server-side rate limit (`3/min`).
- Account is activated (`emailVerified = true`) only after `verifyEmailWithToken` validates the hashed token.
