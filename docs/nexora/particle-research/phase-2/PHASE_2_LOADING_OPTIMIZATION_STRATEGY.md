# Phase 2 — Loading & Slow-Network Optimization Strategy

**Phase 1 Empirical Baseline (`phase1-metrics.json`):**
- Normal (`1440×900`): `BOOTSTRAP` `293 ms` (`FCP 872 ms`), `INITIALIZING` `813 ms`, `GLOBE_FORMING` `3226 ms`, `RIVER_ACTIVE` `5952 ms`, `longTasks` `1686 ms` @ `1516 ms`.
- Fast 3G: `INITIALIZING` `3129 ms`, `RIVER_ACTIVE` `7809 ms`.
- Slow 3G: `INITIALIZING` `10530 ms`, `RIVER_ACTIVE` `15327 ms`.
- CPU 4x: `INITIALIZING` `3921 ms`, `RIVER_ACTIVE` `9176 ms`.

---

## 1. What `maxReadyWaitMs` Actually Does

In `src/components/river/river-loading-controller.ts:339-358`:
- `maxReadyWaitMs` (`2400 ms`) is **only** a safety timeout inside `GLOBE_ACTIVE` if `criticalReadySeen` remains `false`.
- Whenever `criticalReadySeen` is `true`, `GLOBE_ACTIVE` transitions at `minGlobeHoldMs` (`1050 ms`).
- **Key Insight:** On Slow 3G, `10,530 ms` of the `15,327 ms` total occurred **before** `INITIALIZING` (waiting for deferred Three.js/R3F chunk downloads), **not** inside `maxReadyWaitMs`. Blindly reducing `maxReadyWaitMs` from `2400` to `1600` would **not** fix the Slow 3G network download bottleneck and could prematurely cut off slow-hydrating devices.

---

## 2. Independent Evaluation of Optimization Levers

| Lever | Type of Gain | Impact | Risk | Recommendation |
|---|---|---|---|---|
| **1. Post-FCP Dynamic Preload** (`<link rel="modulepreload">` or tighter `requestIdleCallback` after FCP) | Actual loading | Starts Three.js download sooner without blocking SSR Hero paint | Slight bandwidth contention with Hero fonts/CSS | **Evaluate** carefully; keep Hero LCP protected |
| **2. Chunk Splitting / Tree-Shaking** | Actual loading & JS eval | Reduces `18` chunks & `1686 ms` parse/compile long task | Build config complexity | **Investigate** `three` import surface in `river-*` |
| **3. Deferring Non-Critical Geometry Work** (e.g., splitting `createRiverParticleGeometry` or idle pre-warming) | Perceived smoothness | Reduces `1686 ms` single-frame main-thread block | Added state complexity | **Candidate** if long task exceeds `500 ms` on mid-tier CPUs |
| **4. Shader Pre-Compilation** | First-frame jank | First WebGL frame already masked by `RiverStaticFallback` until `>= 2` frames drawn | None | **Already mitigated** by `visibleFramesRef >= 2` |
| **5. `maxReadyWaitMs` / Hold Durations** | Animation shortening | Shortens choreography, NOT network load | Visual discontinuity / rushed Globe | **Do not shorten blindly**; preserve Globe presence |

**Honest Expectation:** Without shrinking the Three.js/R3F bundle transfer size, Slow 3G (`400 Kbps`) cannot reliably guarantee `RIVER_ACTIVE < 12s` solely through timer tweaks.
