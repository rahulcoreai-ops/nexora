# Phase 14 — Performance Comparison

| Metric | Baseline (`phase14-baseline.json`) | After (`phase14-after.json`) |
| :--- | :---: | :---: |
| Controller settle frames (60Hz) | `~15 frames` | `~3 frames` |
| Camera-offset coordinate error | `~75.6 CSS px` (`26 X, 71 Y`) | `0 CSS px` (live clip-space NDC) |
| Pointer events/sec (sweep) | `23.7` | `15.3` (extended scenario script) |
| Mean rAF (`1440×900`) | `23.39 ms` | `25.73 ms` (includes live resize + scroll) |
| Main-thread long tasks | `0` | `3` (during `setViewportSize` + scroll) |
| Production `<canvas>` count | `1` | `1` |
