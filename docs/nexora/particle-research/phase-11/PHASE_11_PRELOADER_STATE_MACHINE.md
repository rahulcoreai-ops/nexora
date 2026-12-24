# Phase 11 Preloader State Machine

## `PreloaderSessionController` (`src/components/river/preloader-controller.ts`)
Phase 11 introduces `PreloaderSessionController` as the single-source-of-truth loading session state machine:

- **Session Identity & Stale Callback Rejection**:
  - Each controller instance carries a unique `sessionId`.
  - `isSessionActive` and `bindCallback` reject asynchronous callbacks from disposed or superseded StrictMode mounts.
  - `dispose()` cleanly tears down timers and marks the session inactive on unmount.
- **Monotonic Progress**:
  - `computeMonotonicProgress` enforces `max(current, incoming)` so progress never regresses.
- **Reveal Gating (`isPreloaderReadyToReveal`)**:
  - Requires `GLOBE_ACTIVE` (or active river when pre-scrolled), `>= 2` visible frames, DOM readiness, and font readiness.
- **Defensive Timeout (`armDefensiveTimeout`)**:
  - Single `4500ms` (`PRELOADER_MAX_WAIT_MS`) defensive timeout ensures the overlay never traps the user indefinitely.

## `RiverRenderer` Integration (`src/components/river/river-renderer.tsx`)
- Captures `initialIntroCompleted` on mount and passes `startCompleted={initialIntroCompleted}` to `<LoadedCanvas3D>`.
- Defers `markIntroCompleted()` (`src/components/river/river-provider.tsx`) until after the `380ms` (`PRELOADER_REVEAL_TRANSITION_MS`) fade-out completes.
- Verified by `src/tests/preloader.test.tsx` (`5/5` passed) and headed Chromium (`stalledAt18: false` across `9/9` scenarios).
