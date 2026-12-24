# Phase 11 Globe-First Initialization

## Phase 10 Root Cause
- `RiverRenderer` (`src/components/river/river-renderer.tsx:314`) hardcoded `startCompleted` (`true`) on `<LoadedCanvas3D>`, initializing `createRiverLoadingState` directly into `RIVER_ACTIVE` with `morphProgress = 1` (`src/components/river/river-loading-controller.ts:183-199`).
- `stepRiverLoadingState` (`river-loading-controller.ts:336-353`) also auto-morphed `GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` on `minGlobeHoldMs`/`maxReadyWaitMs` timers even at `scrollY === 0`.

## Phase 11 Implementation
- **`src/components/river/river-renderer.tsx`**: Captures `initialIntroCompleted` on mount and passes `startCompleted={initialIntroCompleted}` to `<LoadedCanvas3D>`, so initial entry at `scrollY = 0` starts in Globe-first mode.
- **`src/components/river/river-loading-controller.ts`**:
  - Removed timer-based `minGlobeHoldMs`/`maxReadyWaitMs` auto-morph at `scrollY === 0`.
  - Initial load at `scrollY < scrollBypassPx` settles in `GLOBE_ACTIVE` (`formationProgress = 1`, `morphProgress = 0`) and holds there until the user scrolls.
  - Added `morphScrollRangePx: 680` to `RiverLoadingConfig` and `initialScrollY` to `CreateRiverLoadingStateOptions` so pre-scrolled loads (`scrollY > 0`) derive `morphProgress` immediately without playing a Globe intro.

## Verification
- `src/tests/river-globe-morph.test.tsx`: verified `GLOBE_ACTIVE` holds at `scrollY = 0` with `morphProgress = 0`, and pre-scrolled entry derives `morphProgress` immediately.
- Headed Chromium (`1440x900`, `p11-globe-dark-1440x900.png`): confirmed `GLOBE_ACTIVE` at `scrollY = 0` after reveal.
