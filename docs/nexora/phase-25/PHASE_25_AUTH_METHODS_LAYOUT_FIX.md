# Phase 25 — Auth Methods Layout Fix

**Files Modified:** `src/components/auth/auth-panel.tsx`

## 1. Bottom Section Structure

- Kept `OR CONTINUE WITH` as the single subtle divider above the unified authentication row.
- Kept `AuthSocialRow` (`Google | GitHub | Microsoft | Email OTP` in Sign In, `Google | GitHub | Microsoft` in Create Account) unchanged in dimensions (`h-9`), alignment, borders, hover/active states, and Email OTP toggling.
- Confirmed `auth-alternative-section` has `borderBottomWidth: "0px"`.
