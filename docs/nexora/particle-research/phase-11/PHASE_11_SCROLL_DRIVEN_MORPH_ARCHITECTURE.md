# Phase 11 Scroll-Driven Morph Architecture

## Reversible State Transitions (`src/components/river/river-loading-controller.ts`)
- Updated `VALID_TRANSITIONS` (`river-loading-controller.ts:52-74`) to be reversible between `GLOBE_ACTIVE <-> MORPHING_TO_RIVER <-> RIVER_ACTIVE`.
- Configured `morphScrollRangePx: 680` on `RiverLoadingConfig`.
- Updated `stepRiverLoadingState` to continuously damp `morphProgress` toward `clamp01(scrollY / 680)` using frame-rate-independent exponential smoothing and transition dynamically between `GLOBE_ACTIVE`, `MORPHING_TO_RIVER`, and `RIVER_ACTIVE`.

## Frame Stepping & StrictMode Safety (`src/components/river/river-motion-controller.ts`, `src/components/river/r3f/river-canvas-3d.tsx`)
- Removed the `lifecycle !== "RIVER_ACTIVE"` early skip in `stepFrame` (`river-motion-controller.ts:392-395`) so scroll changes continue driving `stepRiverLoadingState` in both directions.
- Guarded `loadingRef.current` and `motionRef.current` initialization in `useRiverMotionController` with `loadingInitializedRef` so StrictMode remounts do not reset active/completed lifecycle state.
- Stored `canvasElRef` in `RiverCanvas3D` and re-attached `webglcontextlost`/`webglcontextrestored` listeners in `useEffect` via `attachContextListeners` across StrictMode remounts.

## Verification
- `npx vitest run src/tests/river-r3f.test.tsx src/tests/river-globe-morph.test.tsx`: `2/2` files, `15/15` tests passed.
- Headed Chromium (`9/9` scenarios): confirmed `GLOBE_ACTIVE` (`scrollY=0`) -> `MORPHING_TO_RIVER` (`scrollY=340`, `p11-morph-dark-1440x900.png`) -> `RIVER_ACTIVE` (`scrollY=800`, `p11-river-dark-1440x900.png`).
