# Phase 22 — Modal Interaction Report

## 1. Backdrop & Dialog Transitions (`motion/react` + `AnimatePresence`)

- **Backdrop (`nx-auth-modal-backdrop`):** Transitions `opacity` (`0 → 1`) and `backdropFilter` (`blur(0px) → blur(14px)`) over `250ms` (`[0.22, 1, 0.36, 1]`), keeping the actual landing page recognizable behind a dark (`rgba(6, 9, 7, 0.72)`) or light (`rgba(20, 24, 19, 0.42)`) translucent scrim.
- **Dialog (`role="dialog"`):** Transitions `opacity` (`0 → 1`), `scale` (`0.96 → 1`), and `y` (`12 → 0`) over `240ms`, with zero aggressive bounce or layout shift.
- **Reduced Motion:** `useReducedMotion()` collapses backdrop and dialog transitions to `{ duration: 0 }`.

## 2. Dismissal & Scroll Lock Guards

- **Close Controls:** Upper-right Close button (`data-testid="auth-modal-close"`), `Escape` key, and clicking the backdrop outside the dialog all close the modal.
- **Submission Lock:** `onSubmittingChange` prevents `Escape`, outside-click, or Close button dismissal while an email/password, OTP, sign-up, or OAuth request is in flight.
- **Scroll Lock:** Locks `document.documentElement.style.overflow` and `document.body.style.overflow` to `"hidden"` while open, restoring exact prior scroll state on close (`scrollLocked: true`, `scrollRestored: true` verified across all 16 QA runs).
