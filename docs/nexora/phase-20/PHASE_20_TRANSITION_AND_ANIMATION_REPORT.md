# Phase 20 — Transition and Animation Report

**Files:** `src/components/auth/auth-brand-showcase.tsx`, `src/components/auth/auth-panel.tsx`

## 1. Auth Panel Mode Transitions

- Inner form transitions use `<motion.div key={...}>` with a `190ms` fade + subtle vertical slide inside the stationary `lg:h-[754px]` outer frame.
- Avoided `AnimatePresence mode="wait"` exit blocking, eliminating mode-switch input lag and preventing jsdom timer stalls in Vitest unit tests.
- Under `prefers-reduced-motion: reduce`, motion transitions collapse cleanly without blocking state updates.

## 2. Brand Showcase 6-Card Shuffle Transitions

- Uses `motion/react` spring transforms (`SHUFFLE_SPRING`) operating on GPU-accelerated properties (`x`, `y`, `scale`, `opacity`, `zIndex`) every `2750ms`.
- Pauses automatically on hover, focus, off-screen scroll (`IntersectionObserver`), hidden tab (`visibilitychange`), or reduced-motion preference.
