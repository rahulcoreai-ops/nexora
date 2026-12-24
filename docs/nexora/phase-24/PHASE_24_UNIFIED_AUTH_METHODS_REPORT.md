# Phase 24 — Unified Auth Methods Report

**Components:** `src/components/auth/auth-social-row.tsx`, `src/components/auth/auth-panel.tsx`

## 1. Unified 4-Method Row (Sign In)

- Consolidated `Google`, `GitHub`, `Microsoft`, and `Email OTP` into one horizontal row (`grid-cols-2 sm:grid-cols-4 gap-2`, equal `h-9` height, centered icons and labels).
- On narrow mobile (`< 640px`), the grid adapts cleanly to a `2×2` arrangement with zero overflow or clipped labels.
- In `Create Account` mode, `showEmailOtp={false}` renders the 3 OAuth providers (`Google | GitHub | Microsoft`) in a `grid-cols-3` row.

## 2. Email OTP Toggle Behaviour

- `Email OTP` (`data-testid="auth-method-otp-btn"`) uses a subtle Mail icon and restrained Muted Chartreuse active state (`aria-pressed={isEmailOtpActive}`).
- Clicking `Email OTP` switches `signInMethod` between `"password"` and `"otp"`, preserves the entered email address, updates the primary CTA to `Send verification code →`, and **never** calls `/api/auth/otp/send` until the user explicitly submits the form.
- Clicking `Use Password instead` (or `Email OTP` again) restores password authentication while preserving the email address.
