# Phase 12 — Rollback and Risk Report

## 1. Modified & Created Files
- **Created:** `src/components/river/r3f/river-globe-rings.tsx`
- **Modified:**
  - `src/components/river/r3f/river-globe-geometry.ts`
  - `src/components/river/r3f/river-shaders.ts`
  - `src/components/river/r3f/river-scene-3d.tsx`
  - `src/components/river/river-loading-controller.ts`
  - `e2e/landing.spec.ts`

## 2. Rollback Procedure
To revert Phase 12 cleanly:
1. `rm src/components/river/r3f/river-globe-rings.tsx`
2. `git checkout -- src/components/river/r3f/river-globe-geometry.ts src/components/river/r3f/river-shaders.ts src/components/river/r3f/river-scene-3d.tsx src/components/river/river-loading-controller.ts e2e/landing.spec.ts`

## 3. Residual Risks & Limitations
- **Physical Mobile Hardware:** Automated QA ran on macOS Chromium (`390×844`, `maxDpr = 1`); physical iOS Safari and Android Chrome validation remains unverified in this session.
- **Additional Draw Calls at `scrollY = 0`:** `RiverGlobeRings` adds 3 low-poly `MeshBasicMaterial` meshes only while `morphProgress < 0.45` and sets `group.visible = false` once scrolled into the River.
