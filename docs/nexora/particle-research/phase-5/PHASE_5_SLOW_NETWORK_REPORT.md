# Phase 5 — Slow Network & Loading Report (Checkpoint F)

**Objective:** Account for Slow 3G `INITIALIZING` latency (`~10.5s`) without regressing Hero LCP or faking readiness.

---

## 1. Root Cause & Assessment

- **Normal Network:** `initialLoadMs` improved slightly from `3725 ms` (baseline) to `3522 ms` (after); `longTasks` included `1648 ms` @ `1359 ms` for Three.js/R3F chunk evaluation & GLSL compilation.
- **Slow 3G (`400 Kbps`):** Downloading the deferred Three.js + R3F bundle (~18 chunks) over `400 Kbps` accounts for `~10.5s` before `INITIALIZING` begins (`phase1-metrics.json`), while `RiverStaticFallback` (`ssr-globe-bootstrap`) keeps the 3D-projected SVG Globe visible with `0` blank frames.
- **Decision:** Preserve `deferThreeLoad = true` (`requestIdleCallback(..., { timeout: 140 })`) and `maxReadyWaitMs = 2400 ms` so Hero FCP/LCP and Globe continuity remain protected.
