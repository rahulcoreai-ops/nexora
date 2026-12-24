# Phase 1 — Executive Summary: River of Intelligence & Particle Globe Audit

**Phase:** 1 (Read-Only Deep Visual & Technical Audit)  
**Production Target:** NEXORA (`src/app/page.tsx`, `src/app/prompt-library/page.tsx`)  
**Principle:** One unified `THREE.Points` particle system renders the Particle Globe, Globe-to-River morph, and 7-stage River of Intelligence on a single persistent WebGL canvas.

---

## 1. Key Findings Summary

1. **Unified Architecture Confirmed:** `RiverRenderer` (`src/components/river/river-renderer.tsx`) mounts an immediate SSR-safe SVG Globe (`RiverStaticFallback`) on initial paint, defers Three.js/R3F chunk loading until post-Hero idle (`requestIdleCallback` timeout `140ms`), and cross-dissolves into a single `THREE.Points` WebGL host (`RiverCanvas3D` -> `RiverScene3D` -> `RiverParticles3D`) after `>= 2` verified visible GPU frames.
2. **Real Cause of Multi-Second WebGL Initialization:** Headed Chromium instrumentation (`phase1-deep-audit.mjs`) measured `domInteractive = 163.4 ms` and `first-contentful-paint = 872 ms`, followed by `longTasks` at `1004 ms` (`437 ms`) and `1516 ms` (`1686 ms`) while parsing the 18 dynamic JS chunks (Three.js + R3F), compiling GLSL shaders, and allocating the `6,400`-particle `BufferGeometry` + `128×4` `FloatType` LUT. Under Slow 3G (`400 Kbps`), `INITIALIZING` began at `10,530 ms` and `RIVER_ACTIVE` at `15,327 ms`.
3. **Pure Globe Wake Gap:** `stepWakeTrail` (`river-particles-3d.tsx:218`) only runs when `morphProgress >= 0.35`. Pure Globe stages receive tilt/rotation/glow boost via `uPointerNdc` and `uPointerWake`, but lack localized particle-parting wake on the sphere.
4. **Particle Techniques Evaluated:** Flow Field, Floating Dust/Mist, Interactive Swarm, and Shader Rendering are already present in GPU-driven form; Particle Network (neighbor lines) is **not** present and should not be added naively via `O(N²)` CPU pairs—if desired in Phase 2, it should be limited to subtle cursor-local or k-nearest-neighbor/grid-hashed connections.
5. **Outdated Report Discrepancy:** `PHASE_3_2_R3F_PROTOTYPE_REPORT.md` still describes `r3f-prototype/` as having separate `river-particles.tsx` / `river-camera.tsx` / `river-scene.tsx` files (`1,800 / 4,200 / 8,000` particles). In current source (`src/components/river/r3f-prototype/r3f-prototype.tsx`), those files no longer exist; the prototype directly mounts production `RiverCanvas3D`.

---

## 2. Priority Matrix (Evidence-Based)

| Priority | Item | Evidence |
|---|---|---|
| **P0** | None (0 console errors, 0 page errors, 0 overflow, single-canvas isolation verified across all 7 viewports) | `phase1-deep-audit.mjs`, `river-audit.mjs` |
| **P1** | **Slow-network R3F init & `maxReadyWaitMs` latency** (`10.5s` init / `15.3s` `RIVER_ACTIVE` on Slow 3G; `1686 ms` parse/compile long task on desktop) | `river-loading-controller.ts:30-37`, `phase1-metrics.json` |
| **P1** | **Localized pointer wake on Pure Globe** (`stepWakeTrail` gated to `morphProgress >= 0.35`) | `river-particles-3d.tsx:218`, `river-shaders.ts:99-168` |
| **P2** | **Organic streamline flow in Playground/mid-sections** (strands read slightly vertical behind wide cards in `p1-playground.png`) | `p1-playground.png`, `river-shaders.ts:242-265` |
| **P2** | **2D fallback telemetry attribute parity** (`data-river-engine` is `null` on `RiverOfIntelligenceCanvas` under `?river=2d` or `webglcontextlost`) | `river-canvas.tsx`, `phase1-metrics.json` |
| **P3** | **Optional cursor-local neural filaments** (only if spatial grid avoids `O(N²)`) & mobile DPR `1.25` option on high-end devices | `river-canvas-3d.tsx:177` |
