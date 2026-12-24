# Phase 11 Performance Benchmark

## Headed Chromium Production Benchmark (`next start` @ `127.0.0.1:3099`)
Measured across `9/9` passing scenarios (`1920x1080`, `1440x900`, `768x1024`, `390x844` x 2, plus warm `1440x900`) with `0` console/page errors:

| Metric | Observed Range / Value |
| :--- | :--- |
| DOMContentLoaded (DCL) | `76–347ms` |
| First Contentful Paint (FCP) | `312–1776ms` |
| Cold Reveal | `1799–4198ms` |
| Warm Reveal | `2255ms` |
| Hover rAF Frame Rate | `55.9–62.2 FPS` |
| Hover Avg Frame Time | `16.09–17.90ms` |
| Flow Motion Delta (`flowMotionDeltaPct`) | `99.34%–99.41%` |

## Preloader Overhead & WebGL Environment Note
- `NexoraPreloader` (`src/components/river/nexora-preloader.tsx`) renders an SVG/CSS particle-sphere with zero `<canvas>` and zero full-screen `backdrop-filter`.
- Headed Chromium with forced `--use-angle=swiftshader` on macOS stalled WebGL at `INITIALIZING` (`62%`) beyond `12s`; native GPU headed Chromium completed all `9` scenarios cleanly.
