# Phase 7 — Rollback & Recovery Plan

- **Phase 7 Code Modifications:** None (`0` production files modified).
- **Deployment Rollback:** Re-deploy previous known-good static/Next.js build artifact if post-launch smoke checks fail.
- **Particle Engine Granular Rollback:**
  - `src/components/river/r3f/river-shaders.ts`: Revert Phase 4/5 GLSL Wake, Curl, or `__nxVerified` blocks independently.
  - `src/components/river/r3f/river-particles-3d.tsx`: Revert `hadActiveWakeRef` / `prefersReducedMotion` guard.
  - `src/components/river/river-canvas.tsx`: Revert `data-river-engine="canvas-2d"`.
- **Runtime Recovery:** `RiverWebGLErrorBoundary` and `webglcontextlost` automatically fall back to `RiverOfIntelligenceCanvas` (`canvas-2d`); `prefers-reduced-motion` renders `reduced-static` (`0` canvases).
