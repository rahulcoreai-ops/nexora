# NEXORA Preloader Regression Report

## Fixed Phase 10 Defects
1. **18% (`PAGE_RENDERING`) Stall**: Replaced hydration-sensitive `mounted === false` gating with `PreloaderSessionController` monotonic progress (`computeMonotonicProgress`). Verified `stalledAt18: false` across all 9 headed Chromium scenarios.
2. **Premature Unmount / Cut-off 380ms Fade**: Moved `markIntroCompleted()` (`src/components/river/river-provider.tsx:60-63`) in `src/components/river/river-renderer.tsx` to execute only after the `380ms` (`PRELOADER_REVEAL_TRANSITION_MS`) fade-out completes.
3. **StrictMode Re-run Resets**: Added `sessionId`, `isSessionActive`/`bindCallback`, and `dispose()` in `src/components/river/preloader-controller.ts`, plus `loadingInitializedRef` in `src/components/river/river-motion-controller.ts` and `attachContextListeners` in `src/components/river/r3f/river-canvas-3d.tsx`.
4. **Background Focus Leak**: Added `inert` management on `[data-nexora-app-shell]` and `[data-nexora-chatbot-shell]` via `PreloaderOverlayContext` (`preloaderActive`).

## Post-Change Verification Suite
- `npm run lint`: passed (`0` errors, `3` pre-existing `no-location-assign-relative-destination` warnings in `navigation-menu.tsx` and `prompt-library-app.tsx`).
- `npm run typecheck`: passed (`0` errors).
- `npm test`: `8/8` files, `67/67` tests passed (including `src/tests/preloader.test.tsx` `5/5`).
- `npm run build`: passed (`next build`, `6` static routes).
- `npm run test:e2e -- --workers=1`: `27/27` tests passed (`1.8m`).
