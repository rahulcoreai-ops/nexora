# Phase 12 — Performance Benchmark

## 1. Resource & Draw-Call Footprint
- **WebGL `<Canvas>` Count:** `1` (`canvasCount: 1` across all 7 viewports).
- **Particle Geometry:** Unchanged single `THREE.Points` `BufferGeometry` (`6,400` desktop / `2,850` mobile, `<= 16` vertex attributes).
- **Additional Globe-Only Meshes (`RiverGlobeRings`):** 1 `SphereGeometry(32×32)` + 2 `TorusGeometry(12×120)` (`MeshBasicMaterial`, `depthWrite: false`). Automatically culled (`group.visible = false`) once `morphProgress >= 0.45`, adding `0` draw calls during River scrolling.
- **New npm Dependencies:** `0`.

## 2. Headed Chromium Benchmark (`1440×900`, Metal GPU, `next start`)
Measured via `phase12-verify.mjs`:
- **Globe Entry (`GLOBE_ACTIVE`, `preloaderCount: 0`):**
  - Desktop Dark (`1440×900`): `3228 ms`
  - Desktop Light (`1440×900`): `1970 ms`
  - Mobile Dark (`390×844`): `1579 ms`, `canvasW: 390` at `innerW: 390` (`maxDpr = 1` preserved)
- **Globe rAF Pacing (`1440×900`, `43` frames):**
  - Mean rAF: `21.18 ms`
  - Median rAF: `17.1 ms`
  - P95 rAF: `33.7 ms`
  - Frames > `33 ms`: `9`
- **Scroll Morph Round-Trip (`1440×900`):** `GLOBE_ACTIVE` (`0px`) -> `MORPHING_TO_RIVER` (`340px`) -> `RIVER_ACTIVE` (`820px`) -> `GLOBE_ACTIVE` (`0px`).
