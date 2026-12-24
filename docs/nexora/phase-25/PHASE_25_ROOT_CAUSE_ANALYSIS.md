# Phase 25 — Root Cause Analysis

## 1. Exact Element & CSS Rule Responsible

- **File:** `src/components/auth/auth-panel.tsx` (Security Footer `<div>` at line 973 prior to fix)
- **Offending Classes:** `border-t border-nx-border/65` combined with `mt-auto pt-3`

## 2. Why It Appeared Directly Below the Authentication Row

In Phase 20/21, `AuthPanel` had a fixed desktop height (`lg:h-[754px]`), so `mt-auto` pushed the security footer to the bottom edge of the tall card. When Phase 22/24 transitioned `AuthPanel` to a compact, content-measured modal (`variant="modal"`), `mt-auto` collapsed to `0px` margin-top, placing the security footer's `border-t border-nx-border/65` immediately beneath `auth-alternative-section` (`Google | GitHub | Microsoft | Email OTP`), creating the appearance of an unwanted horizontal line directly under the authentication buttons in both Sign In and Create Account.
