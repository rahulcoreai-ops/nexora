# Phase 3 — Executive Summary: Isolated Particle Experiments

**Status:** Phase 3 Complete — Production Unchanged.

1. **Experiment A (`globe-wake`):** **PASSED.** Localized spherical repulsion (`0.14`) + tangential swirl (`0.11`), clamped to `0.22 * uGlobeRadius`, with `exp(-dt * 3.1)` recovery ran at `60.3 FPS` (`0` frames `> 24 ms`) with clean visual recovery.
2. **Experiment B (`curl-flow`):** **PASSED.** `appW`/`expW`-weighted curl streamline modulation eliminated vertical lane stiffness in `Playground` while preserving `Pricing` (`clarityGuard`) and running at `60.5 FPS` (`0` frames `> 24 ms`).
3. **Experiment D (`mobile-dpr`):** **INCONCLUSIVE on physical thermal/battery; PASSED in Chromium emulation** (`60.2–60.6 FPS` across `430×932`, `390×844`, `360×780` at both `1.0` and `1.25` DPR).
4. **Experiment C (Neural Filaments):** **REJECTED** based on visual evidence from A & B; avoided generic constellation clutter.
5. **Production Isolation:** Verified via unit tests, Playwright E2E, and `git diff` — zero production files touched.
