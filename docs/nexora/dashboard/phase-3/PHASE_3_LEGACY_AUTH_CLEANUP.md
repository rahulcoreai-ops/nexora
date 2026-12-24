# PHASE 3 — LEGACY AUTH CLEANUP

## 1. Dependency Audit
Grep audit of `AuthShell`, `auth-shell`, `.nx-auth-bg`, and `/auth/*` showed:
- `src/components/auth/auth-shell.tsx` was referenced only by the 5 standalone pages under `src/app/auth/` and `src/tests/auth.test.tsx`.
- `.nx-auth-bg` in `src/app/globals.css` was referenced only by `src/components/auth/auth-shell.tsx`.
- `.nx-auth-card-glass` and `.nx-auth-modal-backdrop` are actively used by `AuthModal`, `AuthPanel`, and the Customer Dashboard, so they were preserved.

## 2. Removed Legacy UI
- **Deleted:** `src/components/auth/auth-shell.tsx` (obsolete standalone page wrapper).
- **Removed from `src/app/globals.css`:** `.nx-auth-bg` and `:root[data-theme="light"] .nx-auth-bg`.

## 3. Backward-Compatible Route-to-Modal Redirects
All 5 legacy URLs now redirect cleanly to `/` with `?auth=<mode>` (preserving `callbackUrl`, `email`, and `token` query parameters):
- `src/app/auth/sign-in/page.tsx` → redirects authenticated users to `/dashboard` (or sanitized `callbackUrl`), or unauthenticated users to `/?auth=sign-in`.
- `src/app/auth/sign-up/page.tsx` → redirects authenticated users to `/dashboard` (or sanitized `callbackUrl`), or unauthenticated users to `/?auth=sign-up`.
- `src/app/auth/forgot-password/page.tsx` → `/?auth=forgot-password`.
- `src/app/auth/verify-email/page.tsx` → `/?auth=verify-email`.
- `src/app/auth/verify-otp/page.tsx` → `/?auth=verify-otp`.

## 4. Preserved Components & APIs
- Preserved all primary modal components: `auth-modal-provider.tsx`, `auth-modal.tsx`, `auth-panel.tsx`, `auth-social-row.tsx`, `auth-inputs.tsx`, `sign-out-button.tsx`.
- Preserved all API routes under `src/app/api/auth/`.
