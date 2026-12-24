# NEXORA Phase 15 — Performance Before/After Report

## 1. Architectural Performance Impact
- **Removed from production bundle execution on `/` and `/prompt-library`:**
  - Dynamic import and initialization of Three.js / React Three Fiber (`RiverCanvas3D`, `RiverScene3D`, `RiverParticles3D`, `RiverGlobeRings`, GLSL shaders).
  - Preloader blocking overlay (`NexoraPreloader`), progress timers, and `inert` lock on `[data-nexora-app-shell]` / `[data-nexora-chatbot-shell]`.
  - Continuous WebGL draw calls, 128×4 `FloatType` DataTexture LUT updates, and `useRiverMotionController` `requestAnimationFrame` / scroll / pointer loops.

## 2. Measured Production Metrics (`next start`, Headed Chromium)
Measured via `phase15-verify.mjs` against `next start` (127.0.0.1:3015) across 8 viewports in Dark and Light themes:

| Viewport | Theme | DCL (ms) | FCP (ms) | Mean rAF (ms) | p95 rAF (ms) | FPS | Canvas | Preloader |
|---|---|---|---|---|---|---|---|---|
| 1920×1080 | Dark | 88 | 712 | 20.62 | 66.0 | 48.5 | 0 | 0 |
| 1440×900 | Dark | 279 | 360 | 18.70 | 33.3 | 53.5 | 0 | 0 |
| 1280×800 | Dark | 265 | 376 | 16.77 | 17.5 | 59.6 | 0 | 0 |
| 1024×768 | Dark | 263 | 364 | 18.11 | 32.8 | 55.2 | 0 | 0 |
| 768×1024 | Dark | 79 | 352 | 16.64 | 17.6 | 60.1 | 0 | 0 |
| 430×932 | Dark | 246 | 296 | 18.37 | 17.6 | 54.4 | 0 | 0 |
| 390×844 | Dark | 305 | 356 | 16.75 | 17.7 | 59.7 | 0 | 0 |
| 360×780 | Dark | 290 | 312 | 16.14 | 17.5 | 62.0 | 0 | 0 |
| 1920×1080 | Light | 1092 | 928 | 25.88 | 133.0 | 38.6 | 0 | 0 |
| 1440×900 | Light | 75 | 464 | 17.86 | 17.7 | 56.0 | 0 | 0 |
| 1280×800 | Light | 407 | 460 | 19.68 | 49.6 | 50.8 | 0 | 0 |
| 1024×768 | Light | 319 | 472 | 16.45 | 17.4 | 60.8 | 0 | 0 |
| 768×1024 | Light | 278 | 376 | 17.11 | 17.6 | 58.5 | 0 | 0 |
| 430×932 | Light | 250 | 312 | 16.50 | 17.6 | 60.6 | 0 | 0 |
| 390×844 | Light | 233 | 284 | 17.17 | 17.7 | 58.3 | 0 | 0 |
| 360×780 | Light | 240 | 272 | 16.81 | 17.7 | 59.5 | 0 | 0 |

- Zero preloader wait time (`0 ms` artificial hold).
- Zero WebGL GPU pass overhead on production routes.
