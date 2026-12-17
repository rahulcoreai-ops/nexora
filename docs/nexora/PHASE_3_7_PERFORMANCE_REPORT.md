# NEXORA — Phase 3.7 Performance Report

**Environment:** Production `next build` + `next start -p 3100`, Headed Google Chrome (`verify-p37.json`, `deviceScaleFactor: 1`).  
**Disclosure:** Mobile `390×844` measurements were collected using Chrome desktop responsive/touch emulation (`hasTouch: true, isMobile: true`), **not** physical iOS or Android phone GPUs.

---

## 1. Frame Pacing & Lifecycle Timing (`120` Active `requestAnimationFrame` Samples)

| Target Viewport | Preset (`data-river-quality`) | Median Interval (`p50`) | Effective FPS | Tail (`p95`) | Missed Frames (`> 22 ms`) | Full `RIVER_ACTIVE` Arrival |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Desktop `1440×900` | `high` | `16.8 ms` | `59.5 fps` | `34.1 ms` | `27 / 120` (compositor background spike under multi-capture Chrome session) | `4523–6426 ms` (varies with Chrome warm/cold startup + 1.6s Globe showcase) |
| Mobile `390×844` (emulated) | `medium` (`2850` particles) | `16.6 ms` | `60.2 fps` | `17.4 ms` | `0 / 120` (`0%`) | `3401–3463 ms` |

## 2. Architecture & Efficiency Invariants Preserved

- **Single `THREE.Points` Draw System & Deferred R3F Chunk:** Preserved unchanged; no duplicate WebGL contexts or second canvases (`1` canvas element when WebGL active).
- **Real-Time Uniform Updates Without React Re-Renders:** Orbital rotation, layer spin differential, breathing (`uGlobePulse`), and River flow (`uFlowOffset`) update refs imperatively inside `useFrame`.
- **Fallback Parity:** SSR SVG bootstrap renders immediately without blocking first paint; Canvas 2D fallback (`?river=2d` or `webglcontextlost`) and reduced-motion static skip (`zero` Three.js download) remain verified by E2E tests.
