# Phase 3 — Attention-Aware Motion Specification & Implementation

**Module:** `src/components/river/river-motion-state.ts`  
**Controller:** `src/components/river/river-canvas.tsx`  
**Tests:** `src/tests/river-engine.test.tsx`, `e2e/landing.spec.ts`

---

## 1. State Machine Architecture

`stepRiverMotionState(machine, inputs, config)` implements a pure, allocation-free, monotonic state machine driven by `performance.now()` and `motion/react` scroll telemetry (`useScroll`, `useVelocity`, `useSpring`). State transitions are written to `data-motion-state` on `<canvas>` only when the state identifier changes (zero per-frame DOM writes and zero React `setState` calls).

```mermaid
stateDiagram-v2
  [*] --> READING_IDLE
  READING_IDLE --> ACTIVE_SCROLL: "scrollDelta > 0.75px or |velocity| > 18px/s"
  ACTIVE_SCROLL --> SECTION_TRANSITION: "dominantStageId changes while scrolling"
  SECTION_TRANSITION --> ACTIVE_SCROLL: "hold >= 550ms while scrolling"
  ACTIVE_SCROLL --> READING_IDLE: "no scroll for 1800ms"
  SECTION_TRANSITION --> READING_IDLE: "no scroll for 1800ms"
  READING_IDLE --> EXTENDED_IDLE: "no scroll for 9500ms"
  EXTENDED_IDLE --> ACTIVE_SCROLL: "user resumes scrolling"
  ACTIVE_SCROLL --> TAB_HIDDEN: "document.hidden === true"
  READING_IDLE --> TAB_HIDDEN: "document.hidden === true"
  EXTENDED_IDLE --> TAB_HIDDEN: "document.hidden === true"
  TAB_HIDDEN --> READING_IDLE: "document.hidden === false"
  ACTIVE_SCROLL --> REDUCED_MOTION: "prefers-reduced-motion: reduce"
  READING_IDLE --> REDUCED_MOTION: "prefers-reduced-motion: reduce"
```

---

## 2. Configurable Timings & Kinetic Behaviour (`DEFAULT_RIVER_MOTION_CONFIG`)

| State | Trigger | Flow Speed Target | Kinetic Behaviour |
|---|---|---|---|
| **`ACTIVE_SCROLL`** | `scrollDelta > 0.75px` or `\|velocityPxSec\| > 18` | `1.0 + min(1.65, \|v\| * 0.00085) * 0.45` | Follows scroll direction via damped `scrollFlowBias` (`[-0.55, +0.85]`); accelerates smoothly without resetting particle world positions. |
| **`SECTION_TRANSITION`** | `dominantStageId` changes during scroll (`550ms` hold) | Same damped scroll response | Smoothly bridges section stage configurations while keeping particle identities continuous. |
| **`READING_IDLE`** | Stationary for `>= 1800ms` (`readingIdleDelayMs`) | `0.17` (`17%` drift) | Eases exponentially (`rate = 2.8`) into a calm, non-distracting drift while keeping the river gently alive while the user reads. |
| **`EXTENDED_IDLE`** | Stationary for `>= 9500ms` (`extendedIdleDelayMs`) | `0.06` (`6%` drift) | Further reduces motion into subtle ambient drift and gentle luminance breathing (`0.88 + 0.08 * sin(...)`) without abruptly freezing. |
| **`TAB_HIDDEN`** | `document.visibilityState === "hidden"` | `rAF` cancelled | Immediately cancels `requestAnimationFrame` scheduling and resumes cleanly into `READING_IDLE` when visible. |
| **`REDUCED_MOTION`** | `prefers-reduced-motion: reduce` | `0` (`rAF` disabled) | Suspends the animation loop completely and renders a single deterministic static composition synced to scroll and theme. |

---

## 3. Pointer Wake Coexistence & Hygiene
- Hovering or moving a fine pointer (`(hover: hover) and (pointer: fine)`) over any section never pauses or freezes the river; it applies bounded (`<= 18px`) C1 raised-cosine laminar wake deflection via `river-pointer-field.ts` and decays `wakeDx` / `wakeDy` exponentially after the cursor moves away.
- Coarse/touch pointers and the `Pricing` (`clarity`) stage disable pointer wake (`pointerInfluence === 0`).
- All listeners (`scrollY`, `pointermove`, `pointerleave`, `resize`, `visibilitychange`, `nexora:river-pulse`, `ResizeObserver`, `MutationObserver`, `matchMedia`) are cleaned up deterministically on unmount.
