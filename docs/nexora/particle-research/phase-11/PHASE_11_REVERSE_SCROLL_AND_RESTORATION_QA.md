# Phase 11 Reverse Scroll and Restoration QA

## Reverse Scroll (`RIVER_ACTIVE -> MORPHING_TO_RIVER -> GLOBE_ACTIVE`)
- Because `VALID_TRANSITIONS` in `src/components/river/river-loading-controller.ts` is bidirectional (`GLOBE_ACTIVE <-> MORPHING_TO_RIVER <-> RIVER_ACTIVE`) and `stepFrame` in `src/components/river/river-motion-controller.ts` no longer skips `stepRiverLoadingState` when `lifecycle === "RIVER_ACTIVE"`, scrolling back toward `scrollY = 0` smoothly damps `morphProgress -> 0` and restores `GLOBE_ACTIVE`.

## Scroll Restoration (`initialScrollY > 0`)
- `CreateRiverLoadingStateOptions` accepts `initialScrollY` (`src/components/river/river-loading-controller.ts`), deriving `morphProgress` immediately from `clamp01(scrollY / 680)` (`morphScrollRangePx: 680`) on pre-scrolled reloads or history restorations without replaying the Globe intro.

## QA Verification
- `src/tests/river-globe-morph.test.tsx`: Verified scrolling down transitions `GLOBE_ACTIVE -> MORPHING_TO_RIVER -> RIVER_ACTIVE`, scrolling back to `scrollY = 0` reverses to `GLOBE_ACTIVE`, and pre-scrolled entry derives `morphProgress` immediately (`15/15` tests passed across `river-r3f.test.tsx` and `river-globe-morph.test.tsx`).
- `e2e/landing.spec.ts`: `27/27` tests passed (`1.8m`), including reverse scroll back to `GLOBE_ACTIVE`.
- Headed Chromium (`9/9` scenarios): Verified `GLOBE_ACTIVE` (`scrollY=0`) -> `MORPHING_TO_RIVER` (`scrollY=340`) -> `RIVER_ACTIVE` (`scrollY=800`) -> `GLOBE_ACTIVE` (`scrollY=0`).
