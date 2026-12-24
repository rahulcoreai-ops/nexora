# Phase 2 — Mobile Visual Quality Specification

**Current Configuration (`river-canvas-3d.tsx:177`, `river-section-config.ts:106-116`):**
- Quality preset: `medium` (`2,850` particles, `2,280` if `hardwareConcurrency <= 4`).
- `maxDpr = 1` (hard-capped on `tier === "mobile"`).
- `enableForegroundLayer = true`, `pointSizeScale = 1.05` (+ `1.24` mobile shader multiplier).

---

## 1. DPR `1.0` vs. `1.25` Trade-Off Analysis

| Criterion | DPR `1.0` (Current) | DPR `1.25` (Experiment D Candidate) |
|---|---|---|
| **Fragment Pixel Count (`390×844`)** | `329,160` px | `514,313` px (`+56.25%` fill rate) |
| **Point Sharpness** | Slightly soft on 3x Retina displays | Noticeably crisper nano-particle cores |
| **Battery / Thermal** | Minimal mobile GPU load | Moderate increase; safe if `Mist` overdraw is bounded |
| **Frame Pacing Target** | `<= 16.6 ms` | Must remain `<= 16.6 ms` mean, `<= 24 ms` P95 on Safari/Chrome |

**Recommendation (Do Not Change Yet):** Keep `maxDpr = 1` in production until **Experiment D** validates `<= 16.6 ms` frame pacing and zero thermal throttling on `390×844` / `360×780`.

---

## 2. Touch Interaction Alternative

- Fine-pointer hover does not exist on touchscreens (`pointerFine = false`).
- `river-motion-controller.ts:317-325` already triggers `pointerWake = Math.max(pointerWake, 0.52)` on `pointerdown` (tap).
- In Phase 2/3, **Experiment A**'s spherical Globe wake will naturally respond to taps on mobile with a calm radial ripple that decays smoothly (`exp(-dt * 3.1)`), avoiding any persistent touch-drag interference with native vertical scrolling.
