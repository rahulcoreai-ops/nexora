# Phase 23 — Single Authentication UI Architecture

## 1. Unified Hierarchy

All authentication flows route through one shared UI stack:

`AuthModalProvider` (`src/components/auth/auth-modal-provider.tsx`)  
→ `AuthModal` (`src/components/auth/auth-modal.tsx`)  
→ `AuthPanel` (`src/components/auth/auth-panel.tsx`)  
→ `AuthSocialRow` (`src/components/auth/auth-social-row.tsx`)

Direct-entry routes (`/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/verify-email`, `/auth/verify-otp`) reuse the exact same `AuthPanel` inside `AuthShell` (`src/components/auth/auth-shell.tsx`), eliminating duplicate form implementations.

## 2. Supported Modes Inside `AuthPanel`

- `sign-in` (Email + Password default, Email OTP via `Use Email OTP instead`)
- `sign-up` (Create Account with email-verification gating)
- `forgot-password` & token-based password reset
- `verify-email`
- `verify-otp`
