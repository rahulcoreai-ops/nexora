# Phase 23 — Modal Motion Specification

**Primary Files:** `src/components/auth/auth-modal.tsx`, `src/components/auth/auth-panel.tsx`

## 1. Backdrop Motion (`AnimatePresence`)

- **Initial:** `opacity: 0`, `backdropFilter: "blur(0px)"`
- **Enter:** `opacity: 1`, `backdropFilter: "blur(14px)"`, `duration: 0.31s`, `ease: [0.22, 1, 0.36, 1]`
- **Exit:** `opacity: 0`, `backdropFilter: "blur(0px)"`, `duration: 0.21s`, `ease: [0.4, 0, 1, 1]`

## 2. Dialog Motion

- **Initial:** `opacity: 0`, `scale: 0.965`, `y: 12`
- **Enter:** `opacity: 1`, `scale: 1`, `y: 0`, `duration: 0.34s`, `ease: [0.22, 1, 0.36, 1]` (zero bounce/overshoot)
- **Exit:** `opacity: 0`, `scale: 0.975`, `y: 6`, `duration: 0.21s`, `ease: [0.4, 0, 1, 1]`

## 3. Internal Form Transitions (`auth-panel.tsx`)

- `<motion.div key={`${mode}-${mode === "sign-in" ? signInMethod : "form"}`}>`
- **Initial:** `opacity: 0`, `y: 6` → **Animate:** `opacity: 1`, `y: 0` (`190ms`, `[0.22, 1, 0.36, 1]`).
- No competing outer `<motion.section>` on `AuthPanel`; no `mode="wait"` exit delay.
- `useReducedMotion()` collapses all transitions to `{ duration: 0 }`.
