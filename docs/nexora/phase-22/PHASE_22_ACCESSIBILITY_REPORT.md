# Phase 22 — Accessibility Report

## 1. ARIA & Dialog Semantics

- Modal container sets `role="dialog"`, `aria-modal="true"`, and `aria-labelledby="nx-auth-panel-heading"` bound to the active modal heading (`Welcome back`, `Create your NEXORA account`, `Reset your password`, `Verify your email`, `Enter verification code`).
- Close button includes `aria-label="Close authentication modal"`.
- Social provider buttons and form inputs preserve explicit labels, `aria-selected` tab semantics, and `:focus-visible` outlines.

## 2. Keyboard & Focus Management

- **Initial Focus:** Opening the modal moves focus into the first enabled form input inside the dialog.
- **Focus Trap:** `Tab` and `Shift+Tab` cycle within focusable controls inside `dialogRef` while the modal is open.
- **Escape Key:** Pressing `Escape` closes the modal (blocked during active form submission).
- **Focus Restoration:** `AuthModalProvider` captures `document.activeElement` before opening and restores focus (`preventScroll: true`) to the triggering element upon close.
