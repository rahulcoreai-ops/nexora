# Phase 3 — Performance Benchmark Report

**Environment:** Production build (`next build` + `next start`) in headed Chromium (`headless: false`).  
**Measurement Note:** Metrics reflect `requestAnimationFrame` main-thread intervals; isolated GPU shader execution time was not measured via WebGL timer queries.

| Scenario | Viewport | Frames | Mean `rAF` | Est. FPS | P95 `rAF` | Max `rAF` | `>24ms` / `>32ms` |
|---|---|---|---|---|---|---|---|
| **Exp A: Globe Wake (Hover)** | `1440×900` | `91` | `16.59 ms` | `60.3` | `17.5 ms` | `17.7 ms` | `0 / 0` |
| **Exp B: Curl Flow (Playground)** | `1440×900` | `91` | `16.53 ms` | `60.5` | `17.6 ms` | `17.7 ms` | `0 / 0` |
| **Exp D: Mobile DPR 1.0** | `430×932` | `91` | `16.62 ms` | `60.2` | `17.4 ms` | `17.6 ms` | `0 / 0` |
| **Exp D: Mobile DPR 1.25** | `430×932` | `91` | `16.52 ms` | `60.5` | `17.2 ms` | `17.7 ms` | `0 / 0` |
| **Exp D: Mobile DPR 1.0** | `390×844` | `91` | `16.61 ms` | `60.2` | `17.6 ms` | `17.7 ms` | `0 / 0` |
| **Exp D: Mobile DPR 1.25** | `390×844` | `91` | `16.51 ms` | `60.6` | `17.3 ms` | `17.6 ms` | `0 / 0` |
| **Exp D: Mobile DPR 1.0** | `360×780` | `91` | `16.53 ms` | `60.5` | `17.1 ms` | `17.5 ms` | `0 / 0` |
| **Exp D: Mobile DPR 1.25** | `360×780` | `91` | `16.55 ms` | `60.4` | `17.5 ms` | `17.7 ms` | `0 / 0` |

- **7-Viewport Matrix (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×780`):** `canvasCount = 1`, `overflow = false`, `0` console/page errors.
