# Phase 5 — Mobile DPR Benchmark Report (Checkpoint C)

**Objective:** Evaluate mobile `maxDpr = 1.0` vs `1.25` without prematurely promoting `1.25`.

---

## 1. Findings & Physical Device Limitation

- **Emulated Chromium (`430×932`, `390×844`, `360×780`, `deviceScaleFactor: 2`):** Both `DPR 1.0` (`16.53–16.62 ms`, `60.2–60.5 FPS`) and `DPR 1.25` (`16.51–16.55 ms`, `60.4–60.6 FPS`) passed frame pacing with `0` frames `> 24 ms` (`phase3-metrics.json`).
- **Physical Devices (Android Chrome & iOS Safari):** **INCONCLUSIVE** — physical mobile devices are not attached in this desktop environment, so battery drain, SoC thermal throttling, and Safari WebGL fill-rate behavior cannot be measured.
- **Decision:** **Retain `maxDpr = 1`** in production (`src/components/river/r3f/river-canvas-3d.tsx:177`) per the Phase 5 decision rule.
