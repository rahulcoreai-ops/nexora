# Phase 10 — Loading Lifecycle and Readiness Report

## 1. Readiness Gates (`src/components/river/river-renderer.tsx`)
The preloader measures real initialization milestones rather than animating fake percentage timers:
1. **SSR / Hydration (`18%` -> `28%`, `PAGE_RENDERING`):** `useSyncExternalStore` hydration + `probeDomCriticalReadiness()` in `requestAnimationFrame` confirming Hero (`#top`) and Navigation (`header, nav`) layout dimensions.
2. **Fonts Ready (`+14%` -> `42%`):** `document.fonts.ready` resolution (with `900ms` defensive fallback).
3. **Three/R3F Chunk Loaded (`+20%` -> `62%`, `RIVER_INITIALIZING`):** Dynamic import of `src/components/river/r3f/river-canvas-3d.tsx` (`deferThreeLoad = false` so chunk loading runs in parallel with fonts/layout).
4. **Visible River Frames Verified (`+38%` -> `100%`, `READY_TO_REVEAL`):** `RiverParticles3D` fires `onFirstVisibleFrame` only after `>= 2` frames are drawn with a valid non-lost WebGL context, uploaded `128×4` LUT, and viewport-sized canvas.

## 2. Non-Blocking Recovery
- **`prefers-reduced-motion`:** Bypasses preloader and Three.js download, rendering `RiverStaticFallback` (`variant="river-static"`, `engine="reduced-static"`).
- **WebGL Unavailable / Context Lost / `?river=2d`:** `handleFallbackRequired` dismisses the preloader and mounts `RiverOfIntelligenceCanvas` (`canvas-2d`).
- **Defensive Timeout (`PRELOADER_MAX_WAIT_MS = 4500ms`):** Guarantees reveal (`FALLBACK_RECOVERY`) even under stalled network/GPU conditions.
- **SPA Return (`introAlreadyDone`):** Skips preloader immediately on client-side route return.
