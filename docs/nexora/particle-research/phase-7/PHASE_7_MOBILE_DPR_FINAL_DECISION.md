# Phase 7 — Mobile DPR Final Decision (Checkpoint D)

**Final Decision:** **Retain `maxDpr = 1` in Production** (`src/components/river/r3f/river-canvas-3d.tsx:177`)

- **Rationale:** While desktop Chromium mobile emulation (`390×844`, `430×932`, `360×780`) ran at `60.4–60.6 FPS` under `DPR 1.25`, physical Android Chrome and iOS Safari validation remains **INCONCLUSIVE**. Per the Phase 7 decision rule, `maxDpr = 1` is retained until real multi-device hardware testing confirms zero battery/thermal/fill-rate regression.
