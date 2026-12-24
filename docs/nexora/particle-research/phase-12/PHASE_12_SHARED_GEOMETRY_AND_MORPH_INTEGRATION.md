# Phase 12 — Shared Geometry and Morph Integration

## 1. Single-System Integration (`src/components/river/r3f/river-scene-3d.tsx`)
`RiverScene3D` renders `RiverCamera3D`, `RiverGlobeRings`, and `RiverParticles3D` inside the single persistent `<Canvas>` (`RiverCanvas3D`). The `THREE.Points` `BufferGeometry` (`aYNorm`, `aSlot`, `aLayer`, `aStrand`, `aCross`, `aPhase`, `aSize`, `aAlpha`, `aSpeed`, `aKeep`, `aZSeed`, `aGlobeSeed`, `position`) remains the sole particle buffer for both the Globe and the River.

## 2. Scroll-Driven Reversible Morph & Top Dead-Zone (`src/components/river/river-loading-controller.ts`)
- Added `computeScrollMorphTarget(scrollY, morphScrollRangePx)` with `MORPH_START_DEADZONE_PX = 48` so returning near the top (`scrollY <= 48px`, e.g., after anchor scroll or trackpad momentum) settles cleanly to `morphProgress = 0` (`GLOBE_ACTIVE`) and re-reveals `RiverGlobeRings`.
- Used `morphDtSec = Math.min(0.12, Math.max(0.0005, input.dtSec))` with `dampRate` (`9.5` forward / `8.8` reverse) and `0.008` snap threshold so forward and reverse morphs track wall-clock time smoothly on both Metal GPU and software WebGL.
