# Phase 14 — Pointer Latency Baseline

Captured via `phase14-baseline.mjs` against `next start` (`1440×900`, Metal GPU, `phase14-baseline.json`):

| Metric | Baseline Measurement |
| :--- | :--- |
| Pointer event frequency (`pointermove` sweep) | `23.7 events/sec` (`26` events) |
| Controller settle frames (`posLerp = 8.5`) | `~15 frames` (~250ms at 60Hz) |
| Coordinate offset error (camera-offset `ptrWorld`) | `~26 CSS px (X)`, `~71 CSS px (Y)`, `~75.6 CSS px (radial)` |
| Mean rAF during active hover sweep | `23.39 ms` |
| Main-thread long tasks | `0` |
