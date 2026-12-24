# NEXORA Phase 16 — Viewport and Performance Report

## 1. Viewport-Aware Lifecycle Control
- **IntersectionObserver (`AcademySection`):** Observes `#academy` (`threshold: [0, 0.12, 0.25]`). Sets `isInView = true` when intersecting (`intersectionRatio >= 0.12` or `intersectionRect.height >= 160`) and `false` when offscreen, updating `data-auto-cycling`.
- **Tab Visibility (`visibilitychange`):** Pauses the loop when `document.visibilityState === "hidden"` and resumes when visible.
- **Hover Pause:** `onMouseEnter` / `onMouseLeave` on `academy-card-stack` pauses/resumes cycling so pointer interaction is stable.
- **Reduced Motion (`prefers-reduced-motion`):** Uses `motion/react` `useReducedMotion()` + media query subscription; when enabled, `isCyclingActive` is `false`, transitions use `{ duration: 0 }`, and the `Auto Stage` toggle is hidden.

## 2. Performance Discipline
- Uses existing `motion/react` only; zero new animation libraries, zero Canvas/WebGL, zero per-frame React state updates.
- All timers (`window.setTimeout`) and observers (`io.disconnect()`, `removeEventListener`) are cleaned up on unmount or dependency change.
