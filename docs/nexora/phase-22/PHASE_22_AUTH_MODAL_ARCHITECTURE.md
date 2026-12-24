# Phase 22 — Auth Modal Architecture Report

## 1. Architectural Shift

Replaced the full-screen split-screen authentication page (`AuthBrandShowcase` + side card) with a single global **Landing-Integrated Authentication Modal** (`AuthModalProvider` + `AuthModal` + `AuthPanel`), while updating `AuthShell` so direct authentication routes (`/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/verify-email`, `/auth/verify-otp`) render the same centered Liquid Glass dialog surface without the removed 6-card showcase.

## 2. Core Components

- **`src/components/auth/auth-modal-provider.tsx`:** Global React context (`useAuthModal`) mounted once inside `NexoraProviders`, managing `isOpen`, `mode`, `initialEmail`, `initialToken`, `callbackUrl`, `isSubmitting`, body scroll locking, and focus restoration (`triggerElementRef`).
- **`src/components/auth/auth-modal.tsx`:** Renders `AnimatePresence` + `motion/react` backdrop (`opacity: 0 → 1`, `backdropFilter: blur(0px) → blur(14px)`, `250ms`) and centered `500px` (`max-h-[88dvh]`) Liquid Glass dialog (`opacity`, `scale: 0.96 → 1`, `y: 12 → 0`, `240ms`).
- **`src/components/auth/auth-panel.tsx`:** Shared form & auth experience supporting `variant="modal"` (with upper-right Close button and `onSubmittingChange` guard) and `variant="page"`.
- **`src/components/auth/auth-shell.tsx`:** Centered Liquid Glass host for direct auth URLs with `Back to NEXORA` link and `ThemeToggle`.
