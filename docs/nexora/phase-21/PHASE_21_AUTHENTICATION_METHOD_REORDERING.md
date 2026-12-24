# Phase 21 — Authentication Method Reordering Report

**Files Modified:**
- `src/components/auth/auth-panel.tsx`
- `src/components/auth/auth-social-row.tsx`

## 1. New Panel Hierarchy

1. **Authentication Header:** NEXORA logo (`NexoraMark`), `Welcome back` / `Create your NEXORA account`, and supporting subtitle.
2. **Account Mode Selector:** Segmented `Sign In` / `Create Account` control.
3. **Primary Email Authentication Form:**
   - **Sign In (Password default):** Email address, Password + `Forgot password?`, `Keep me signed in`, primary `Sign In →` CTA (`h-11`).
   - **Sign In (Email OTP):** Email address, `Keep me signed in`, primary `Send verification code →` CTA (`h-11`).
   - **Create Account:** Full Name, Email address, Password (with strength indicator), Confirm Password, Terms & Privacy checkbox, primary `Create Account →` CTA (`h-11`).
4. **Alternative Authentication Section — BOTTOM (`data-testid="auth-alternative-section"`):**
   - `OR CONTINUE WITH` divider.
   - `AuthSocialRow`: Google, GitHub, Microsoft in a single compact horizontal row (`h-9`, visibly smaller than the `h-11` primary CTA).
   - Secondary method toggle (in `sign-in` mode): `Use Email OTP instead` (switches to OTP) / `Use Password instead` (restores Password).
5. **Security Footer (`mt-auto`):** Bottom-pinned enterprise security notice.

## 2. Preserved Functionality

All existing OAuth (`/api/auth/oauth/[provider]`), Email/Password (`/api/auth/sign-in`), Email OTP (`/api/auth/otp/send`, `/api/auth/otp/verify`), Sign Up (`/api/auth/sign-up`), Email Verification, Forgot/Reset Password, and `/dashboard` RBAC redirects remain intact without public role selectors or fake success states.
