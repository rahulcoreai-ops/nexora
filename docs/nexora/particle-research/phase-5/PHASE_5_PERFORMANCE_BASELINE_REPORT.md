# Phase 5 — Performance Baseline Report (Checkpoint A)

**Objective:** Establish an empirical pre-optimization baseline separating main-thread `rAF` pacing, GPU WebGL draw time (`EXT_disjoint_timer_query_webgl2`), draw calls, and JS heap memory.  
**Environment:** Production build (`next build` + `next start`) in headed Chromium (`1440×900`, `dpr = 1`, Dark theme).

---

## 1. Baseline Measurements (`phase5-baseline.json`)

| State | Frames | Mean `rAF` | Median `rAF` | Est. FPS | P95 `rAF` | Max `rAF` | `>33ms` / `>50ms` | GPU Mean (`drawArrays`) | Draw Calls/Frame | Heap (MB) |
|---|---|---|---|---|---|---|---|---|---|---|
| **Pure Globe** | `57` | `21.25 ms` | `16.9 ms` | `47.0` | `33.6 ms` | `34.5 ms` | `8 / 0` | `0.574 ms` (`14` samples) | `1` | `22.98` |
| **Globe Wake** | `55` | `22.01 ms` | `17.1 ms` | `45.4` | `34.1 ms` | `34.2 ms` | `9 / 0` | `0.570 ms` (`29` samples) | `1` | `22.52` |
| **RIVER_ACTIVE (Hero)** | `114` | `21.97 ms` | `17.0 ms` | `45.5` | `33.9 ms` | `50.6 ms` | `21 / 1` | `0.414 ms` (`59` samples) | `1` | `20.53` |
| **AI Workspace** | `102` | `17.80 ms` | `16.7 ms` | `56.2` | `32.8 ms` | `34.3 ms` | `5 / 0` | `0.270 ms` (`60` samples) | `1` | `19.87` |
| **Playground** | `68` | `26.76 ms` | `32.8 ms` | `37.4` | `34.0 ms` | `50.0 ms` | `24 / 0` | `0.247 ms` (`60` samples) | `1` | `22.09` |
| **Pricing** | `65` | `27.74 ms` | `32.9 ms` | `36.0` | `33.9 ms` | `50.0 ms` | `18 / 0` | `0.216 ms` (`60` samples) | `1` | `23.51` |
| **Footer** | `52` | `34.97 ms` | `33.5 ms` | `28.6` | `50.2 ms` | `50.6 ms` | `27 / 4` | `0.207 ms` (`60` samples) | `1` | `19.68` |
| **Chatbot Open** | `41` | `36.82 ms` | `33.5 ms` | `27.2` | `50.6 ms` | `51.0 ms` | `23 / 4` | `0.201 ms` (`60` samples) | `1` | `27.99` |
| **Reduced Motion** | — | — | — | — | — | — | — | `0` canvases | `0` | — |

- **Initial WebGL Mount (`initialLoadMs`):** `3725 ms`.
- **Long Tasks:** `8` tasks recorded (largest: `1700 ms` @ `1789 ms` during Three.js/R3F chunk evaluation & shader compile).
- **Zero Errors:** `0` console errors, `0` page errors.
