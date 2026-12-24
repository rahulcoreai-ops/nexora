# Phase 24 — Form State Report

**Component:** `src/components/auth/auth-panel.tsx`

## 1. Cross-Mode State Policy

| Transition | Email | Password / Confirm Password |
|---|---|---|
| `Sign In (Password) → Email OTP` | Preserved | Retained in Sign In state (hidden in OTP) |
| `Email OTP → Password` | Preserved | Restored |
| `Sign In → Create Account` | Preserved | Cleared on Sign In return |
| `Create Account → Sign In` | Preserved | Explicitly cleared (`setPassword("")`, `setConfirmPassword("")`) |
| Reopening Modal | Reset cleanly via `sessionKey` | Never persisted in storage |
