# Phase 13 — Performance Comparison Report

Measured under identical headed Chromium conditions (`1440×900`, Metal GPU, `next start`):

| Scenario | Before Mean (ms) | After Mean (ms) | Before >33ms | After >33ms | Long Tasks (Before / After) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Hero Globe Idle | 21.39 | 20.40 | 12 | 11 | 0 / 0 |
| Hero Globe Wake | 19.77 | 20.55 | 10 | 8 | 0 / 0 |
| Mid Morph (`340px`) | 19.15 | 18.52 | 5 | 5 | 0 / 0 |
| Active River (`820px`) | 17.24 | 17.60 | 4 | 4 | 0 / 0 |
| AI Workspace | 17.11 | 19.97 | 3 | 10 | 0 / 0 |
| Playground | 26.17 | 28.73 | 19 | 20 | 0 / 0 |
| Pricing | 27.58 | 29.03 | 18 | 16 | 0 / 0 |
| Footer | 31.82 | 36.13 | 24 | 26 | 0 / 0 |
| Chatbot Open | 23.38 | 24.84 | 15 | 13 | 0 / 0 |

## Limitations
- Single-run rAF samples have ~1–3 ms variance due to OS/Metal scheduling.
- Sections with large `backdrop-filter` glass panels (`Playground`, `Pricing`, `Footer`) remain compositor-bound at ~27–36 ms while Liquid Glass blur is preserved over a continuously animating full-screen WebGL canvas.
