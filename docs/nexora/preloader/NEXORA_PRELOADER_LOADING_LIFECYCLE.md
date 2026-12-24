# NEXORA Preloader Loading Lifecycle

## Session Initialization & Monotonic Progress
1. `RiverRenderer` (`src/components/river/river-renderer.tsx`) instantiates `PreloaderSessionController` (`src/components/river/preloader-controller.ts`) with a unique `sessionId`.
2. Progress updates pass through `computeMonotonicProgress` (`max(current, incoming)`), preventing backward jumps or stalls at `18%` (`PAGE_RENDERING`).
3. Stale callbacks from superseded mounts are discarded via `isSessionActive` / `bindCallback`.
4. A single defensive timeout is armed via `armDefensiveTimeout` (`4500ms`, matching `PRELOADER_MAX_WAIT_MS`).

## Reveal Gating
`isPreloaderReadyToReveal` gates reveal on:
- Scene lifecycle reaching `GLOBE_ACTIVE` (or active river when pre-scrolled)
- `>= 2` visible rendered frames (`visibleFramesRef.current >= 2` + `resizedToViewport` + `pts.visible` in `src/components/river/r3f/river-particles-3d.tsx:287-299`)
- DOM readiness
- Fonts readiness

## Fade-Out & Intro Completion
- `RiverRenderer` captures `initialIntroCompleted` on mount and passes `startCompleted={initialIntroCompleted}` to `<LoadedCanvas3D>`.
- `markIntroCompleted()` (`src/components/river/river-provider.tsx:60-63`) is only invoked **after** the `380ms` (`PRELOADER_REVEAL_TRANSITION_MS`) fade-out completes, fixing the Phase 10 bug where synchronous `markIntroCompleted()` flipped `introAlreadyDone = true` and unmounted `<NexoraPreloader>` immediately.

## Observed Lifecycle Verification
- Headed Chromium (`127.0.0.1:3099`, 9/9 scenarios): monotonic progress with `stalledAt18: false`, `chatbotInertDuringPreload: true` -> `false` after reveal, landing in `GLOBE_ACTIVE` at `scrollY=0`.
