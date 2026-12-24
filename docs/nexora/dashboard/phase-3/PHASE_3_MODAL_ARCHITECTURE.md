# PHASE 3 — MODAL ARCHITECTURE

## 1. Single Source of Truth
`AuthModalProvider` (`src/components/auth/auth-modal-provider.tsx`) mounted in `NexoraProviders` renders a single `<AuthModal>` instance backed by `<AuthPanel>` (`src/components/auth/auth-panel.tsx`). No standalone authentication page UI remains.

## 2. Route-to-Modal Synchronization
- When a user navigates to `/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/verify-email`, or `/auth/verify-otp`, the Next.js server page redirects to `/?auth=<mode>` (preserving `callbackUrl`, `email`, and `token`).
- `AuthModalProvider` reads `window.location.search` when `pathname === "/"`, cleans the query string via `window.history.replaceState`, and opens the modal in the requested mode via `requestAnimationFrame`.
- When navigation leaves `/` (e.g., `router.push("/dashboard")` upon successful login), `AuthModalProvider` detects the `pathname` change and resets `isOpen` and `isSubmitting` cleanly.

## 3. Error UX Improvements (`src/components/auth/auth-panel.tsx`)
- Added `updateField()` wrapper so editing any credential field (`email`, `password`, `fullName`, `confirmPassword`, `otpCode`) immediately clears stale `errorMessage`.
- Unified mode-return buttons (`Change email`, `Back to Sign In`) on `switchTopTab("sign-in")` so `errorMessage` and `statusMessage` are always cleared on mode transitions.
- Added `if (submitting) return;` guards on `handleSignInSubmit`, `handleSignUpSubmit`, and `handleVerifyOtpSubmit` to prevent duplicate submissions.
- Failed login keeps the modal open and preserves the entered email address.
