# NEXORA Phase 17 — Accessibility Report

## 1. `prefers-reduced-motion`
- `MotionReveal` reads `useReducedMotion()` from `motion/react`.
- When `prefersReducedMotion` is `true`, `MotionReveal` renders a static `<div data-reveal-state="visible">` with zero transforms, zero opacity hiding, and zero `IntersectionObserver` registration.
- Verified in Chromium with `reducedMotion: "reduce"` (`phase17-verify.mjs`): `rmAllVisible: true` across all 7 below-Hero sections.

## 2. JS-Disabled / Progressive Enhancement
- Verified in Chromium with `javaScriptEnabled: false` (`phase17-verify.mjs`): `ssrAllVisible: true` — all 7 below-Hero sections render at `opacity: 1` without requiring JavaScript or `IntersectionObserver`.

## 3. Interaction & Focus Safety
- `MotionReveal` does not use `inert`, `aria-hidden`, or pointer-event locks.
- Interactive controls inside `AI Workspace`, `Academy`, `Playground`, `Pricing`, `Get Started`, `Footer`, and `FloatingChatbot` remain keyboard-accessible at all times.
