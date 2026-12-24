# NEXORA Preloader Performance Report

## Rendering & CSS Overhead
- `src/components/river/nexora-preloader.tsx` uses a deterministic SVG/CSS luminous particle-sphere motif with **zero `<canvas>` elements** and **zero full-screen `backdrop-filter`**, avoiding extra WebGL context contention or full-viewport compositor blur passes during startup.

## Measured Timings (Headed Chromium `next start` @ `127.0.0.1:3099`)
Across 9 verified scenarios (`1920x1080`, `1440x900`, `768x1024`, `390x844` x 2, plus warm `1440x900`):
- **DOMContentLoaded (DCL)**: `76–347ms`
- **First Contentful Paint (FCP)**: `312–1776ms`
- **Cold reveal**: `1799–4198ms`
- **Warm reveal**: `2255ms`
- **Hover rAF**: `55.9–62.2 FPS` (`16.09–17.90ms` average frame time)
- **Flow motion delta**: `99.34%–99.41%` (`flowMotionDeltaPct`)
- **Console / page errors**: `0`

## Defensive Timeout & Software WebGL Note
- `armDefensiveTimeout` is configured at `4500ms` (`PRELOADER_MAX_WAIT_MS`).
- In headed Chromium with forced `--use-angle=swiftshader` on macOS, WebGL stalled at `INITIALIZING` (`62%`) beyond `12s`; native GPU headed Chromium completed all 9 scenarios cleanly.
