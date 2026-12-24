# Phase 10 — Performance and Loading Benchmark

## 1. Cold vs Warm Cache & Lifecycle Timings (`1440×900`, Headed Chromium Metal)
Measured via `phase10-verify.mjs` against `next start`:
- **DOMContentLoaded (`dclMs`):** `112 ms`
- **First Contentful Paint (`fcpMs`):** `844 ms`
- **Cold Cache Preloader Reveal (`revealTimeMs`):** `2996 ms` (`lifecycle="RIVER_ACTIVE"`, `engine="r3f-webgl"`, `preloaderCount: 0`, `canvasCount: 1`)
- **Warm Cache Preloader Reveal (`warmRevealTimeMs`):** `1968 ms`
- **Slow 3G + 4x CPU Throttling Reveal:** `12497 ms` (clean transition to `RIVER_ACTIVE`, `preloaderCount: 0`)
- **SPA Navigation Return (`/ -> /prompt-library -> /`):** `1757 ms` (`RIVER_ACTIVE`)

## 2. Hover Interaction Frame Pacing (`1440×900`)
- **Idle (`43` frames):** mean rAF `18.62 ms`, P95 `33.6 ms`, `4` frames > `33 ms`.
- **Active Circular Hover (`46` frames):** mean rAF `20.19 ms`, P95 `33.9 ms`, `6` frames > `33 ms`.
- **Post-Leave Recovery (`36` frames):** mean rAF `19.47 ms`, P95 `33.5 ms`, `6` frames > `33 ms`.

## 3. Architecture & DPR
- Single `<canvas>` (`canvasCount: 1`), zero React `setState` inside `useFrame`, zero per-frame wake allocations, and `mobile-390` `maxDpr = 1` preserved (`canvasW: 390` at `innerW: 390`).
