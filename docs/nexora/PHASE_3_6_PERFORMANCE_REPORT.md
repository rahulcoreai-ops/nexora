# NEXORA — Phase 3.6 Performance Report

**Environment:** Next.js `16.5.1` (`next build` + `next start -p 3100`), Headed Google Chrome (Playwright Chromium channel `"chrome"`), `1440×900` desktop viewport, `deviceScaleFactor: 1`, extensions disabled.  
**Note:** Physical mobile hardware was not connected; mobile viewports (`360–430px`) were verified via desktop browser viewport/device emulation and explicitly labeled as emulated rather than native mobile GPU telemetry.

---

## 1. Production Frame Pacing & Core Web Vitals

Measured over `120` consecutive `requestAnimationFrame` samples during steady active River animation on the production server (`verify-p36.json` -> `perfAndDev`):

| Metric | Measured Value | Target / Notes |
| :--- | :--- | :--- |
| Median Frame Interval (`p50`) | `16.6 ms` | Smooth 60 Hz pacing |
| Effective Median FPS | `60.2 fps` | Derived from `1000 / 16.6 ms` |
| `p95` Frame Interval | `17.6 ms` | Tight frame stability (`+1.0 ms` tail) |
| Missed Frames (`> 22 ms` threshold) | `0 / 120` (`0%`) | Zero dropped frames during active sampling |
| Largest Contentful Paint (`LCP`) | `248 ms` | Immediate unblocked Hero SSR HTML render |
| Cumulative Layout Shift (`CLS`) | `0.00022` | Effectively zero (`< 0.1` threshold) |
| Long Tasks Observed (`> 50 ms`) | `7` (max `1236 ms`) | Occurs during async post-LCP Three.js/R3F chunk parse & shader compilation window, without blocking initial `248 ms` Hero LCP |
| Full Timeline to `RIVER_ACTIVE` | `4596 ms` | Includes initial `BOOTSTRAP` + `GLOBE_FORMING` (`520 ms`) + hold (`360 ms`) + smooth GPU morph (`1150 ms`) |

## 2. JavaScript Transfer & Deferred Loading Architecture

- **Total JS Transferred (Production landing + active deferred R3F/Three):** `498.3 KB` across `13` JS resource entries (measured via `PerformanceResourceTiming` `transferSize`).
- **SSR Initial Hero / SVG Bootstrap:** Inline SVG (`495` `<circle>` elements in responsive SVG containers) paints at `t = 0 ms` with **zero Three.js download on critical path** (`LCP: 248 ms`).
- **Deferred WebGL Engine:** Loaded post-Hero via `requestIdleCallback(..., { timeout: 140 })` so slow networks (`Slow 3G`: `350 ms` RTT, `55 KB/s` throughput) still render `ssr-globe-bootstrap` immediately from `200 ms` through `>4200 ms` without blocking navigation or user scrolling.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Short-circuits to static fallback immediately without downloading or running Three.js WebGL loops.

## 3. Production Rendering Efficiency Verification

- **No React State Updates per Frame:** All `useFrame` uniform updates mutate refs (`uTime`, `uFlowOffset`, `uFormationProgress`, `uMorphProgress`, `uGlobeRotation`, `uGlobeCenter`, `uWakePos`, `uWakeVel`) imperatively.
- **Zero Per-Frame Object Allocation:** Reuses preallocated `Vector2`, `Vector4`, and `BufferGeometry` attribute buffers.
- **Zero Duplicate Canvas Elements:** Verified via Playwright E2E across initial load, theme toggles, page reloads, and rapid scrolling (`canvas` count strictly `1` when active).
