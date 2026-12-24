# Phase 4 — Phase 5 Recommendations

**Do Not Start Phase 5 Without Explicit Approval.**

1. **Physical Mobile Hardware Benchmark:** Test `maxDpr = 1` vs `1.25` on physical iOS Safari and Android Chrome devices (using `/river-experiments/phase-3?experiment=mobile-dpr`) to measure real battery/thermal behavior.
2. **Slow-Network Loading Investigation:** Evaluate post-FCP modulepreload or Three.js tree-shaking if Slow 3G `INITIALIZING` latency (`~10.5s`) needs tightening.
3. **Optional Lab Cleanup:** Once Phase 4 is signed off, decide whether to retain or archive `/river-experiments/phase-3` and `src/components/river/experiments/phase-3/`.
