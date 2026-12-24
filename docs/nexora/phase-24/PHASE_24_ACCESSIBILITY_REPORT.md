# Phase 24 — Accessibility Report

## 1. Keyboard, ARIA & Reduced Motion

- All inputs (`AuthTextField`, `AuthPasswordField`) use explicit `<label htmlFor={id}>` bindings (no placeholder-only labels) and `aria-invalid` on error.
- Unified 4-method buttons include descriptive `aria-label`s (`Continue with Google`, `Continue with GitHub`, `Continue with Microsoft`, `Sign in with Email OTP` / `Use Password instead of Email OTP`) and `aria-pressed` on the Email OTP toggle.
- Password visibility toggle exposes `aria-label` (`Show password` / `Hide password`) and `aria-pressed`.
- `useReducedMotion()` disables height, crossfade, character-pulse, and icon-scale animations when `prefers-reduced-motion: reduce` is active.
