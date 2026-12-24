# Phase 24 — Auth Mode Transition Report

**Component:** `src/components/auth/auth-panel.tsx`

## 1. Measured-Height Modal Container

- Replaced fixed/unanimated form height with a `ResizeObserver`-measured `motion.div` wrapper (`animate={{ height: measuredHeight }}`, `220ms`, `ease: [0.22, 1, 0.36, 1]`).
- On initial mount (`measuredHeight === "auto"`), `duration` is `0` so there is no opening jump.
- Switching between `Sign In` (`567px` outer dialog), `Email OTP`, `Create Account`, and `Forgot Password` smoothly expands or contracts the modal without clipping, horizontal movement, or footer overlap.

## 2. Internal Content Crossfade (`AnimatePresence mode="popLayout"`)

- **Enter:** `opacity: 0 → 1`, `y: 8px → 0`, `duration: 210ms`, `ease: [0.22, 1, 0.36, 1]`.
- **Exit:** `opacity: 1 → 0`, `y: 0 → -6px`, `duration: 140ms`, `ease: [0.4, 0, 1, 1]`.
- `mode="popLayout"` allows the entering form to appear immediately without waiting for an exit lock, while `useReducedMotion()` collapses all durations to `0`.
