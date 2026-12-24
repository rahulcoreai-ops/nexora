# Phase 4 — Performance Comparison Report

**Environment:** Production build (`next build` + `next start`) in headed Chromium (`1440×900`, macOS).  
**Measurement Distinction:** `requestAnimationFrame` intervals measure main-thread frame pacing (including co-running Hero typing / Workspace demo), **not** isolated GPU shader execution time. No WebGL timer queries were instrumented in production.

| Metric | Phase 1 Baseline (`RIVER_ACTIVE` 2s / 3s) | Phase 3 Lab (`globe-wake` / `curl-flow`) | Phase 4 Production (`globe` / `river` / `playground`) |
|---|---|---|---|
| **Mean `rAF` Interval** | `16.72 ms` / `21.29 ms` | `16.59 ms` / `16.53 ms` | `22.29 ms` / `27.11 ms` / `23.24 ms` |
| **Est. FPS** | `59.8` / `47.0` | `60.3` / `60.5` | `44.9` / `36.9` / `43.0` |
| **P95 `rAF` Interval** | `17.50 ms` / `33.70 ms` | `17.50 ms` / `17.60 ms` | `33.70 ms` / `50.10 ms` / `33.90 ms` |
| **Max `rAF` Interval** | `33.80 ms` / `67.30 ms` | `17.70 ms` / `17.70 ms` | `34.20 ms` / `183.60 ms` (morph settle) / `34.30 ms` |
| **Console / Page Errors** | `0 / 0` | `0 / 0` | `0 / 0` |

- `maxReadyWaitMs` (`2400 ms`), particle counts, and `maxDpr = 1` mobile cap were preserved untouched.
