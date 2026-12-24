# Phase 11 Preloader Progress Root Cause

Checkpoint A audit (`audit-lead`) identified four root causes behind the Phase 10 preloader stalling at `18%` / `62%` or restarting:

1. **18% Stall (`!mounted`)**:
   - `progressPct={18}` (`PAGE_RENDERING`) was rendered whenever `mounted === false` via `useSyncExternalStore(emptySubscribe, () => true, () => false)` (`src/components/river/river-renderer.tsx:79-83, 253-269`). Any hydration delay or failure froze the UI at `18%`.
2. **Premature Unmount / Cut-off 380ms Fade**:
   - In `src/components/river/river-renderer.tsx:222-231`, as soon as `readyToReveal` became `true`, the `useEffect` called `riverCtx?.markIntroCompleted()` **synchronously** before the `380ms` (`PRELOADER_REVEAL_TRANSITION_MS`) timer fired.
   - `markIntroCompleted()` (`src/components/river/river-provider.tsx:60-63`) set `spaIntroCompleted = true` and `introCompleted = true`, changing `riverCtx` identity (`useMemo` at `river-provider.tsx:66-76`) and flipping `introAlreadyDone = true` (`river-renderer.tsx:92`). On the next render, `showPreloader = !preloaderDismissed && !introAlreadyDone` (`river-renderer.tsx:290`) became `false`, unmounting `<NexoraPreloader>` abruptly instead of running the `380ms` fade-out.
3. **StrictMode / Effect Re-Runs**:
   - `src/components/river/river-renderer.tsx:106-138` cleared and re-scheduled `loadThreeEngine` on StrictMode remount; `river-renderer.tsx:183-207` reset `PRELOADER_MAX_WAIT_MS` (`4500ms`).
   - `useRiverMotionController` (`src/components/river/river-motion-controller.ts:199-215`) re-initialized `motionRef.current` and `loadingRef.current` on every `useEffect` run (`[prefersReducedMotion, scrollY]`), resetting lifecycle state on StrictMode remount.
   - `src/components/river/r3f/river-canvas-3d.tsx:148-159` ran `cleanupContextRef.current?.()` on StrictMode unmount, detaching `webglcontextlost`/`webglcontextrestored` listeners if `<Canvas>` `onCreated` was not re-invoked.
4. **62% Stall Before First Visible Frames**:
   - `src/components/river/r3f/river-particles-3d.tsx:287-299` gated `onFirstVisibleFrame` on `visibleFramesRef.current >= 2` + `resizedToViewport` + `pts.visible`. If R3F did not hit 2 frames before `4.5s`, the preloader stalled at `62%` until `timedOutReveal`.
