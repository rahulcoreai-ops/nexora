# Phase 13 — Preloader Globe Visual Audit

## 1. Baseline Finding
Inspection of `src/components/river/nexora-preloader.tsx` (`buildDeterministicSphereParticles`) showed the Phase 11–12 Preloader SVG rendered a 2D circular ring of `156` dots (`Math.cos(angle) * rRing, Math.sin(angle) * rRing`) with one dashed ellipse (`rx="272" ry="134"`), lacking true 3D Fibonacci spherical distribution, front/back hemisphere depth separation, faint inner core depth, and dual tilted orbital rings.

## 2. Integration Strategy
- **Zero Duplicate Engine:** Kept the Preloader strictly SVG/CSS (`<svg viewBox="0 0 800 580">`) with zero `<canvas>` and zero full-screen `backdrop-filter`.
- **Visual Parity with Hero Globe:** Adopted Phase 12's `21st.dev` (`@ln-dev7/components/globe`, MIT) Fibonacci sphere projection (`rotY = 0.42`, `tiltX = 0.40`, `rollZ = 0.15`), front/back hemisphere opacity & size attenuation, faint inner core radial gradient, and dual tilted orbital ellipses (`1.175R` and `1.30R`).
