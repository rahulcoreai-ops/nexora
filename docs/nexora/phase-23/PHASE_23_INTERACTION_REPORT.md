# Phase 23 — Interaction Report

## 1. Verified Modal Interactions

- **Triggers:** Header `Sign In` / `Start for Free` (desktop & mobile), Hero `Start for Free`, and Get Started `Start for Free` all share the single `AuthModalProvider` instance.
- **Dismissal:** Upper-right Close button (`data-testid="auth-modal-close"`), `Escape` key, and clicking the backdrop outside the dialog close the modal cleanly.
- **Submission Guard:** `onSubmittingChange` blocks accidental `Escape`, backdrop-click, or Close-button dismissal while a form or OAuth action is submitting.
- **Accessibility:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby="nx-auth-panel-heading"`, `Tab`/`Shift+Tab` focus trap, initial focus on first enabled input, and focus restoration (`preventScroll: true`) to the triggering element.
- **Scroll Lock:** `document.documentElement.style.overflow` and `document.body.style.overflow` lock while open and restore on close.
