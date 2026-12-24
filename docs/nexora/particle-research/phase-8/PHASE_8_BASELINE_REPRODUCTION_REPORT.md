# Phase 8 — Baseline Reproduction Report (Checkpoint A)

**Environment:** Clean production build (`next build` + `next start`) in headed Chromium (`1440×900`, `DPR 1`, Dark theme).  
**Instrumentation:** `rAF` main-thread intervals + `EXT_disjoint_timer_query_webgl2` GPU pass + CDP `Performance.getMetrics()` (`RecalcStyleCount`, `LayoutCount`).

| State | Mean `rAF` | Median `rAF` | Est. FPS | P95 `rAF` | `>16.7ms` / `>33ms` / `>50ms` | GPU Pass | `recalcStyleDelta` |
|---|---|---|---|---|---|---|---|
| `hero` | `22.00 ms` | `16.9 ms` | `45.5` | `34.1 ms` | `24 / 15 / 0` | `0.407 ms` | `74` |
| `aiWorkspace` | `18.13 ms` | `16.7 ms` | `55.2` | `33.0 ms` | `7 / 4 / 0` | `0.227 ms` | `89` |
| `playground` | `27.26 ms` | `32.8 ms` | `36.7` | `33.9 ms` | `36 / 19 / 1` | `0.226 ms` | `59` |
| `pricing` | `28.39 ms` | `33.1 ms` | `35.2` | `34.2 ms` | `40 / 22 / 0` | `0.203 ms` | `57` |
| `footer` | `36.06 ms` | `33.4 ms` | `27.7` | `50.2 ms` | `50 / 29 / 7` | `0.188 ms` | `50` |
| `footerPlusChatbot` | `40.41 ms` | `34.0 ms` | `24.7` | `50.7 ms` | `45 / 36 / 5` | `0.170 ms` | `45` |
| `heroChatbotOpen` | `26.96 ms` | `32.9 ms` | `37.1` | `33.9 ms` | `45 / 21 / 0` | `0.211 ms` | `68` |

- Reproduced both `footer` (`36.06 ms`) and `footerPlusChatbot` (`40.41 ms`) / `heroChatbotOpen` (`26.96 ms`) 30Hz vsync quantization while GPU particle pass stayed `< 0.41 ms`.
