# Phase 13 — Desktop Performance Baseline

Captured against `next start` (`1440×900`, Metal GPU, `devicePixelRatio = 1`) via `phase13-perf-baseline.mjs` (`phase13-baseline.json`):

| Scenario | Frames | Mean rAF (ms) | Median rAF (ms) | P95 rAF (ms) | >16.7ms | >24ms | >33ms | >50ms | Long Tasks | Heap (MB) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Hero Globe Idle | 66 | 21.39 | 17.0 | 33.6 | 42 | 19 | 12 | 0 | 0 | 19 |
| Hero Globe Wake | 61 | 19.77 | 16.8 | 33.5 | 35 | 12 | 10 | 0 | 0 | 22 |
| Mid Morph (`340px`) | 64 | 19.15 | 16.8 | 33.2 | 36 | 9 | 5 | 1 | 0 | 24 |
| Active River (`820px`) | 70 | 17.24 | 16.7 | 33.1 | 35 | 4 | 4 | 0 | 0 | 20 |
| AI Workspace | 82 | 17.11 | 16.7 | 17.7 | 40 | 4 | 3 | 0 | 0 | 20 |
| Playground | 46 | 26.17 | 32.6 | 33.9 | 37 | 25 | 19 | 1 | 0 | 22 |
| Pricing | 44 | 27.58 | 32.9 | 34.1 | 35 | 29 | 18 | 0 | 0 | 22 |
| Footer | 38 | 31.82 | 33.3 | 34.1 | 37 | 35 | 24 | 0 | 0 | 24 |
| Chatbot Open | 61 | 23.38 | 17.3 | 34.0 | 44 | 25 | 15 | 0 | 0 | 27 |

## Key Diagnosis
- **Zero main-thread long tasks (`0` across all 9 scenarios):** Desktop lag is NOT a JS/React CPU bottleneck.
- **Two distinct bottlenecks:**
  1. **Hero Globe Fragment Overdraw (`21.39 ms` vs `activeRiver` `17.24 ms`):** `6,400` particles concentrated inside one `~250×250px` region, with `layer 4` Mist quads up to `44 * uDpr` px overlapping in the Globe core alongside `Sphere(32,32)` + `2× Torus(12,120)`.
  2. **Browser Compositor `backdrop-filter` Cost (`26.17–31.82 ms`):** Large `backdrop-filter` Liquid Glass surfaces in `Playground`, `Pricing`, `Footer`, and `Chatbot` force Chromium's compositor to re-blur the full-screen fixed WebGL `<canvas>` each frame.
