# Phase 13 — Cinematic Preloader Implementation

## 1. Changes in `src/components/river/nexora-preloader.tsx`
- Replaced the 2D perimeter ring in `buildDeterministicSphereParticles()` with a 3D-projected Fibonacci dotted sphere (`340` sphere particles at `radius = 224`, `golden = Math.PI * (3 - Math.sqrt(5))`, tilted `[0.4, 0, 0.15]` with `perspective = 6.0 / max(2.5, 6.0 - rz)`), plus `48` bottom-wave scatter dots.
- Added `front: boolean` (`rz >= -0.08`) so front-hemisphere dots render in `var(--nx-accent)` (`opacity: 0.32–0.90`) and back-hemisphere dots attenuate subtly in `var(--nx-text-secondary)` (`opacity: 0.08–0.26`).
- Added a faint inner depth sphere (`<circle cx="400" cy="290" r="220" fill="url(#nx-preloader-core)" />`) and dual tilted orbital rings (`rx="263" ry="104" rotate(-12)` and `rx="291" ry="128" rotate(21)`).
- Preserved `PreloaderSessionController`, monotonic progress, `inert` background & `FloatingChatbot`, `<noscript>` auto-hide, and `prefers-reduced-motion`.
