# Phase 6 — Rollback & Recovery Report

- **Phase 6 Code Changes:** Zero production files modified in Phase 6 (stabilization & verification phase).
- **Phase 4–5 Production Delta (`src/components/river/`):**
  1. `src/components/river/r3f/river-shaders.ts` (Globe Wake, Organic Curl, `__nxVerified` uniform cache, `pow` -> multiply).
  2. `src/components/river/r3f/river-particles-3d.tsx` (`prefersReducedMotion` guard on `uPointerWake`, `hadActiveWakeRef` idle copy skip).
  3. `src/components/river/river-canvas.tsx` (`data-river-engine="canvas-2d"`).
- **Runtime Recovery:** `webglcontextlost` falls back to `canvas-2d` (`RiverOfIntelligenceCanvas`); `webglcontextrestored` re-uploads the `128×4` LUT texture; `TAB_HIDDEN` switches R3F `frameloop` to `"demand"`.
