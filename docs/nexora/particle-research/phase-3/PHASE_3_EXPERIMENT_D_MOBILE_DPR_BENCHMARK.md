# Phase 3 — Experiment D: Mobile DPR 1.0 vs 1.25 Benchmark

**Route:** `/river-experiments/phase-3?experiment=mobile-dpr&dpr=1|1.25`  
**Environment:** Headed Chromium (`deviceScaleFactor: 2`), `2,850` particles (`medium` preset).

---

## 1. Measured Emulated Mobile Results (`phase3-metrics.json`)

| Viewport | DPR | Canvas Buffer (px) | Mean `rAF` | Est. FPS | P95 `rAF` | Max `rAF` | `>24ms` / `>32ms` |
|---|---|---|---|---|---|---|---|
| `430×932` | `1.0` | `430 × 932` | `16.62 ms` | `60.2` | `17.4 ms` | `17.6 ms` | `0 / 0` |
| `430×932` | `1.25` | `537 × 1165` | `16.52 ms` | `60.5` | `17.2 ms` | `17.7 ms` | `0 / 0` |
| `390×844` | `1.0` | `390 × 844` | `16.61 ms` | `60.2` | `17.6 ms` | `17.7 ms` | `0 / 0` |
| `390×844` | `1.25` | `487 × 1055` | `16.51 ms` | `60.6` | `17.3 ms` | `17.6 ms` | `0 / 0` |
| `360×780` | `1.0` | `360 × 780` | `16.53 ms` | `60.5` | `17.1 ms` | `17.5 ms` | `0 / 0` |
| `360×780` | `1.25` | `450 × 975` | `16.55 ms` | `60.4` | `17.5 ms` | `17.7 ms` | `0 / 0` |

## 2. Limitations & Verdict

- **Important Limitation:** Desktop Chromium mobile emulation runs on desktop GPU/CPU and **does not** measure real-world mobile thermal throttling or battery drain on physical iOS/Android SoCs.
- **Verdict:** **INCONCLUSIVE for physical thermal/battery** (emulated frame pacing passed `<= 16.7 ms` / `<= 24 ms` P95 cleanly). Production `maxDpr = 1` remains unchanged until tested on physical mobile hardware or gated behind an explicit quality option.
