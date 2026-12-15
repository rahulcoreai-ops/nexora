# Phase 3.2 — Isolated R3F 3D Particle River Prototype Report

**Date:** 2026-12-15  
**Isolated Route:** `/river-prototype` (`src/app/river-prototype/page.tsx`, `next/dynamic` client-only)  
**Prototype Modules:** `src/components/river/r3f-prototype/*`

---

## 1. Prototype Architecture

All prototype code is isolated from the production landing page (`src/app/page.tsx`):

- **`river-prototype-config.ts`:** Quality presets (`low`: `1,800` desktop / `850` mobile; `medium`: `4,200` / `1,150`; `high`: `8,000` / `1,450`), DPR presets (`1 | 1.25 | 1.5`), and Dark/Light NEXORA palettes (`#0B0D0C`/`#C7F36B` and `#F6F7F3`/`#526B2D`).
- **`river-particles.tsx`:** Single `THREE.Points` with pre-allocated `BufferGeometry` attributes (`aYNorm`, `aSlot`, `aLayer`, `aStrand`, `aCross`, `aPhase`, `aSize`, `aAlpha`, `aSpeed`, `aKeep`) and a custom GLSL `ShaderMaterial`. Samples the existing Phase 1 `river-spline.ts` curves into a `128×2` `FloatType` `DataTexture` LUT (`lutTexture`) so vertex positioning, viewport culling, 4-branch distribution, 3D Z-depth (`z ∈ [-1.3, +0.55]`), fine-pointer laminar wake, and Final CTA horizontal horizon execute on the GPU with **~0.00–0.01 ms** per-frame JS uniform updates. Disposes `geometry`, `material`, and `lutTexture` on unmount/rebuild.
- **`river-camera.tsx`:** Perspective camera (`fov = 42`, `z = 10.2`) applying smooth damped scroll depth and subtle pointer parallax via reused `THREE.Vector3` scratch objects (zero `setState` inside `useFrame`).
- **`river-scene.tsx`:** Connects Motion (`useScroll`, `useVelocity`, `useSpring`) and the Phase 3 attention-aware state machine (`stepRiverMotionState`) inside `useFrame`, calling `invalidate()` under `frameloop="demand"` when `prefers-reduced-motion: reduce` is active.
- **`r3f-prototype.tsx`:** Client-only host with `WebGLErrorBoundary`, `checkWebGLAvailable()`, `webglcontextlost` handler, static SVG fallback (`StaticRiverFallback`), `visibilitychange` handling, and interactive Quality / DPR / Theme evaluation toolbar over 7 NEXORA-proportioned `[data-river-stage]` sections.

---

## 2. Visual, Scroll & Adaptive Quality Observations

### 2.1 Visual Verification (`phase3-2-screenshots/`)
- **`r3f-dark-1440-hero.png` & `r3f-light-1440-hero.png`:** Broad, organic, continuous stream of luminous particles with visible 3D Z-depth parallax across both Obsidian Dark and Ivory Light themes.
- **`r3f-dark-1440-how-it-works.png` & `r3f-dark-1440-adaptive.png`:** Coherent 4-branch fan-out and tight convergence crossing smoothly between sections without particle resets.
- **`r3f-dark-1440-final-cta.png`:** Horizontal horizon transition flares across the CTA band and fades before the footer.
- **`r3f-dark-390-hero.png`:** Mobile (`390×844`) automatically scales down to `1,150` particles in a centered vertical current.

### 2.2 Headed Chrome Adaptive Matrix (`1440×900` & `390×844`)
Measured in Headed Chrome (`channel: "chrome"`) on `next start` across idle (`60` frames), active forward+reverse scroll (`1.4s`), and pointer proximity/departure:

| Configuration | Init Load | Idle Avg / p95 `rAF` | Idle FPS | Scroll Avg `rAF` | Scroll FPS | Long Tasks | Heap (`Before -> After`) |
|---|---|---|---|---|---|---|---|
| **Low (`1,800` pts, `DPR 1`)** | `676 ms` | `16.67 / 17.6 ms` | `60.0` | `16.67 ms` | `60.0` | `0` | `12.38 -> 13.26 MB` |
| **Medium (`4,200` pts, `DPR 1`)** | `549 ms` | `16.67 / 17.3 ms` | `60.0` | `16.67 ms` | `60.0` | `0` | `13.75 -> 21.04 MB` |
| **Medium (`4,200` pts, `DPR 1.25`)** | `547 ms` | `16.67 / 17.4 ms` | `60.0` | `16.68 ms` | `60.0` | `0` | `12.96 -> 16.61 MB` |
| **Medium (`4,200` pts, `DPR 1.5`)** | `543 ms` | `16.65 / 17.5 ms` | `60.0` | `16.67 ms` | `60.0` | `0` | `13.50 -> 17.15 MB` |
| **High (`8,000` pts, `DPR 1`)** | `548 ms` | `16.67 / 17.7 ms` | `60.0` | `16.66 ms` | `60.0` | `0` | `28.85 -> 17.72 MB` |
| **Mobile (`390×844`, `1,150` pts)** | `601 ms` | `16.68 / 17.6 ms` | `60.0` | `16.67 ms` | `60.0` | `0` | `11.03 -> 17.11 MB` |

- **Reduced Motion (`reducedMotion: "reduce"`):** Verified `data-motion-state="REDUCED_MOTION"` with `frameloop="demand"` and static rendering.
- **Console Errors / Warnings:** `0` errors; `1` upstream warning (`THREE.Clock` deprecation from R3F `9.8.2` + `three@0.187.0`).
