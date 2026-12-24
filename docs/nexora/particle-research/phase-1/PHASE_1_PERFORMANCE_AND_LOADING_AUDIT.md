# Phase 1 — Performance & Loading Audit

**Environment:** Production build (`next build` + `next start`) in headed Chromium (`1440×900`, macOS).  
**Important Measurement Distinction:** `requestAnimationFrame` intervals measure main-thread frame pacing, **not** isolated GPU shader execution time. Although `EXT_disjoint_timer_query_webgl2` was detected (`true`), the application does not currently attach WebGL timer queries.

---

## 1. Network & CPU Throttled Lifecycle Comparison (`phase1-metrics.json`)

| Condition | Initial Paint (`BOOTSTRAP`) | WebGL Mount (`INITIALIZING`) | `GLOBE_FORMING` | `GLOBE_ACTIVE` | `MORPHING_TO_RIVER` | `RIVER_ACTIVE` |
|---|---|---|---|---|---|---|
| **Normal Network** | `293 ms` (`FCP 872 ms`) | `813 ms` | `3226 ms` | `3824 ms` | `4913 ms` | `5952 ms` |
| **Fast 3G** (`1.6 Mbps, 150ms`) | `8 ms` | `3129 ms` | `4074 ms` | `5672 ms` | `6791 ms` | `7809 ms` |
| **Slow 3G** (`400 Kbps, 400ms`) | `9 ms` | `10530 ms` | `12592 ms` | `13183 ms` | `14254 ms` | `15327 ms` |
| **CPU 4x Throttling** | `749 ms` | `3921 ms` | `6297 ms` | `6942 ms` | `8103 ms` | `9176 ms` |

### Main-Thread Breakdown (Normal Run)
- `domInteractive`: `163.4 ms`, `domContentLoaded`: `163.6 ms`, `loadEventEnd`: `487.0 ms`.
- **Long Tasks (`PerformanceObserver`):** `4` tasks (`232 ms` @ `163 ms`, `437 ms` @ `1004 ms`, **`1686 ms` @ `1516 ms`**, `214 ms` @ `3203 ms`). The `1686 ms` task corresponds to Three.js/R3F chunk evaluation, `6400`-particle `BufferGeometry` creation, `128×4` LUT upload, and GLSL shader compilation.
- **Heap Memory (`performance.memory`):** `usedJSHeapMB: 22.81 MB` / `totalJSHeapMB: 34.99 MB`.

---

## 2. Frame Pacing (`RIVER_ACTIVE`, `1440×900`, High Preset)

| Run | Frames | Mean Interval | Est. FPS | P95 Interval | Max Interval | `>24ms` | `>32ms` | `>50ms` |
|---|---|---|---|---|---|---|---|---|
| **Audit Run A (2s)** | `120` | `16.72 ms` | `59.8` | `17.50 ms` | `33.80 ms` | — | `1` | `0` |
| **Audit Run B (3s)** | `141` | `21.29 ms` | `47.0` | `33.70 ms` | `67.30 ms` | `39` | `39` | `1` |

---

## 3. Stability & Fallback Checks

- **WebGL Context Loss (`webglcontextlost`):** Cleanly switched to Canvas 2D fallback (`canvasCount: 1`, `mode: "animated"`, `0` console/page errors).
- **Repeated Refresh / Navigation:** `0` console errors, `0` page errors, `0` leaked canvases (`/prompt-library` `1` canvas -> return `/` `1` canvas).
- **Reduced Motion:** `reduced-static` (`0` canvases, Three.js chunk never downloaded).
