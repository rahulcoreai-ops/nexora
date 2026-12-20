# NEXORA — Phase 3.9 Demo Lifecycle & Continuous Autoplay Report
**Viewport-Aware Autoplay, Continuous Demo Loop, Visibility Pause & Authoritative State Machine**

---

## 1. Root Cause of Prior Phase 3.8 Autoplay Failure

Inspection of Phase 3.8 `src/components/marketing/workspace-showcase-app.tsx` isolated four defects blocking continuous viewport autoplay:

1. **One-Shot Guard (`hasAutoPlayedRef`):** Autoplay ran only once per mount and ignored viewport exits and re-entries.
2. **Missing Viewport-Exit Cleanup:** `IntersectionObserver` handled only `isIntersecting`, leaving scheduled `setTimeout` animations and discovery timers running silently after scrolling away.
3. **No Continuous Loop State:** The walkthrough halted permanently after one pass (`completed`) instead of holding cleanly (`~1.75 s`) and restarting from Step 1 while visible.
4. **Effect Churn & Missing Page Visibility API:** `startDemoSequence` depended on `runDiscoverySimulation` (`promptInput`), tearing down `IntersectionObserver` during typing, and `document.visibilityState === "hidden"` did not pause active playback.

---

## 2. Authoritative Lifecycle State Machine (`workspace-demo-lifecycle.ts`)

Introduced `DemoLifecycleState`, `canRunAutomaticDemo(...)`, and `CancellableTimeline` in `src/components/marketing/workspace-demo-lifecycle.ts`, integrated into `WorkspaceShowcaseApp`:

```text
  [idle] ──(enter >= 12% viewport & tab visible)──▶ [initializing] (140 ms reset)
    ▲                                                       │
    │                                                       ▼
(exit viewport)                                        [playing] (scope -> type -> Run -> 4 stages -> Coach -> Compare)
    │                                                       │
    │                                                       ▼
    └────────────── [resetting] ◀── (1.75 s hold) ─── [completing]
                         │
                         └──── (while canRunAutomaticDemo === true) ───▶ [initializing] (Loop #2, #3...)
```

- **Single Epoch + Zero Leaked Timers:** Every start or loop reset increments `epoch` synchronously and cancels all registered `setTimeout` handles via `CancellableTimeline.cancelAll()`. No `setInterval` loops exist.
- **Stable Observer Refs:** `IntersectionObserver` (`threshold: [0, 0.12, 0.25]`) and `visibilitychange` depend only on `[prefersReducedMotion, timeline]`, reading latest handlers via refs so progressive typing never detaches observers.
- **User Takeover Priority:** Any real `isTrusted` `pointerdown`, `keydown`, or `input` inside `[data-testid="workspace-showcase-app"]` sets `userTakenOverRef.current = true`, transitions cleanly to `interrupted`, preserves user text, and yields manual control (`Replay Demo` or leaving and re-entering `#workspace` starts a fresh run).

---

## 3. Live Headed Browser Verification (`http://localhost:3000`, `task-1999`)

Executed all 8 required interactive scenarios in headed Chromium against the live development server (`http://localhost:3000`):

| Scenario | Observed Browser State | Console / Page Errors |
| --- | --- | --- |
| **Test 1 — Automatic Start** | At top: `idle`, `cycle=0`. Scrolled to `#workspace` without clicking Replay: `playing`, `cycle=1`, `cursorVisible=true` (`live-loop-1.png`). | `0` |
| **Test 2 — Continuous Loop** | Automatically progressed through Loop #1 → **Loop #2** (`cycle="2"`, `live-loop-2.png`) → **Loop #3** (`cycle="3"`) with aligned cursor inside composer. | `0` |
| **Test 3 — Scroll Away** | Scrolled to top -> immediately `idle`, cursor removed (`0`), prompt text unchanged across `2.2 s` dwell (zero offscreen progression). | `0` |
| **Test 4 — Re-Entry** | Scrolled back into `#workspace` -> started fresh Cycle **`4`** (`initializing`). | `0` |
| **Test 5 — User Interaction** | Clicked & filled custom goal -> immediately `interrupted`; text preserved (`"Build an internal ops portal for freight scheduling"`) over dwell. | `0` |
| **Test 6 — Replay Demo** | Clicked `Replay Demo` -> started clean Cycle **`5`** (`playing`). | `0` |
| **Test 7 — Tab Visibility** | `visibilityState="hidden"` -> `paused`, cursor count `0`; `"visible"` while in viewport -> restarted Cycle **`6`**. | `0` |
| **Test 8 — Reduced Motion** | `reducedMotion: "reduce"` -> static `completed`, `cycle="0"`, `cursorCount=0`. | `0` |

---

## 4. Automated Test & Build Results

- **Lint & TypeScript:** `npm run lint` (`0` errors, `0` warnings), `npm run typecheck` (`0` errors).
- **Unit Tests:** `npm test` — **6/6 files, 52/52 tests passed** (`components.test.tsx` tests `CancellableTimeline`, `canRunAutomaticDemo`, viewport entry autoplay, Loop #1→#2 cycling, exit cancellation, re-entry reset, `visibilitychange`, and `vi.getTimerCount() === 0` after unmount).
- **Production Build:** `npm run build` — **Passed**.
- **Playwright E2E:** `npx playwright test --workers=2` — **20/20 tests passed** (covering Test 20: autoplay on entry, Loop #1→#2, offscreen stop, re-entry restart, manual takeover preservation, Replay Demo, and reduced motion).
- **Remaining Limitations:** Tab visibility inside `verify_p39_live.mjs` exercised the DOM `visibilitychange` API event; multi-window OS tab switching and physical mobile Safari/Android Chrome hardware remain outside headless/emulated Chromium verification.
