# Phase 23 — Legacy Auth Cleanup Report

## 1. Deleted Obsolete Files

- **`src/components/auth/auth-brand-showcase.tsx`** — **Deleted.** Contained the obsolete full-screen left Brand Showcase (`AuthBrandShowcase`, 6-card orbital deck, 3 bottom highlight cards). Repository-wide grep confirmed zero remaining runtime consumers.

## 2. Modified Authentication UI Files

- **`src/components/auth/auth-panel.tsx`** — Removed the competing outer `<motion.section>` entrance animation (`initial/animate/transition`), replacing it with a static `<section>` so `AuthModal` is the sole motion owner for modal entrance/exit.
- **`src/components/auth/auth-modal.tsx`** — Refined `AnimatePresence` backdrop and dialog entrance/exit motion curves and durations.

## 3. Retained Authentication Files (With Reasons)

| File / Directory | Reason Retained |
|---|---|
| `src/components/auth/auth-modal-provider.tsx` | Single global modal state, scroll lock, and focus restoration |
| `src/components/auth/auth-modal.tsx` | Single accessible `role="dialog"` + blurred backdrop |
| `src/components/auth/auth-panel.tsx` | Shared form UI for Sign In, Create Account, Password, OTP, Verify, Reset |
| `src/components/auth/auth-social-row.tsx` | Google, GitHub, Microsoft OAuth button row |
| `src/components/auth/auth-shell.tsx` | Centered direct-route host for `/auth/*` URLs |
| `src/components/auth/sign-out-button.tsx` | Authenticated dashboard sign-out control |
| `src/app/auth/*` (`sign-in`, `sign-up`, `forgot-password`, `verify-email`, `verify-otp`) | Direct-entry URLs reusing `AuthShell` + `AuthPanel` |
| `src/app/api/auth/*` & `src/lib/auth/*` | Backend auth APIs, scrypt hashing, HMAC sessions, OTP, OAuth, RBAC |
| `src/app/globals.css` (`.nx-auth-bg`, `.nx-auth-card-glass`, `.nx-auth-modal-backdrop`) | Active styles for `AuthShell`, `AuthPanel`, and `AuthModal` |
