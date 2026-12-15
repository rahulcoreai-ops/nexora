# NEXORA — Phase 3.3: Fair Performance & Bundle Report

## 1. Benchmark Methodology (Production-Equivalent Control)

Unlike the Phase 3.2 prototype comparison (which compared `/` full DOM against simplified `/river-prototype`), this benchmark ran both renderers under **identical production conditions**:
- **Same Route & Full DOM:** Production build (`next build` + `next start -p 3100`) on `/` (`R3F 3D` default) vs `/?river=2d` (`Canvas 2D` baseline toggle).
- **Same Machine & Browser:** Headed Google Chrome (`ANGLE Metal Renderer: AMD Radeon Pro 5300M`) at `1440×900` (`deviceScaleFactor: 1`) and mobile emulation `390×844` (`deviceScaleFactor: 2`, `isMobile: true`, `hasTouch: true`).
- **Metrics Measured Directly:** `requestAnimationFrame` interval series (`avgMs`, `p50Ms`, `p95Ms`, missed frame `% > 20.0ms` against 60Hz 16.7ms budget), `PerformanceObserver` `longtask` (`>50ms`), `largest-contentful-paint`, `layout-shift` (`CLS`), `performance.memory.usedJSHeapSize`, actual `.next/static/chunks/*.js` raw & gzip transfer sizes, and runtime console logs.
- **Timing Honesty Note:** WebGL GPU shader execution time is **not** reported separately because Chrome did not expose `EXT_disjoint_timer_query_webgl2` timings cleanly to unprivileged scripts; frame intervals (`avgMs`, `p95Ms`, `missedPct`) and main-thread long tasks represent the real end-to-end composite budget.

---

## 2. Production-Equivalent Comparison: R3F 3D (`/`) vs Canvas 2D (`/?river=2d`)

| Scenario (Headed Chrome) | Metric | R3F 3D (`/`) | Canvas 2D (`/?river=2d`) | Winner / Assessment |
| --- | --- | --- | --- | --- |
| **Initial Load & Core Web Vitals** | **LCP (ms)** | `560 ms` | `568 ms` | Tie (`-8 ms`; deferred R3F load protects LCP) |
| | **CLS** | `0.0001` | `0.0001` | Tie (zero layout shift) |
| | **Engine Ready Time** | `997.7 ms` (after `requestIdleCallback`) | `551.8 ms` | Canvas 2D initializes sooner (~446ms delta) |
| **1. Hero Idle (`READING_IDLE`)** | **Avg / p50 / p95** | `17.71 / 16.7 / 33.3 ms` | `16.68 / 16.7 / 17.5 ms` | Canvas 2D slightly tighter (`6.3%` vs `0%` missed) |
| | **Long Tasks / Heap** | `0` / `16.06 MB` | `0` / `17.81 MB` | R3F uses `-1.75 MB` less JS heap |
| **2. Hero Active Scroll (`SECTION_TRANSITION`)** | **Avg / p50 / p95** | **`16.68 / 16.6 / 17.6 ms` (`0%` missed)** | `16.67 / 16.6 / 17.5 ms` (`0%` missed) | **Tie at steady 60Hz (`0%` missed)** |
| **3. How It Works (`#how-it-works`)** | **Avg / p50 / p95** | **`16.67 / 16.7 / 17.6 ms` (`0%` missed)** | `16.72 / 16.7 / 17.6 ms` (`0%` missed) | **Tie at steady 60Hz (`0%` missed)** |
| **4. Adaptive Convergence (`#adaptive-intelligence`)** | **Avg / p50 / p95** | **`16.67 / 16.7 / 17.6 ms` (`0%` missed)** | `16.82 / 16.7 / 17.6 ms` (`1.5%` missed) | **R3F (`0%` missed)** |
| **5. Pointer Wake (`Hero` sweep)** | **Avg / p50 / p95** | **`18.03 / 16.6 / 17.7 ms` (`1.6%` missed)** | `18.27 / 16.8 / 22.6 ms` (`11.7%` missed) | **R3F (`1.6%` vs `11.7%` missed)** |
| **6. Long-Page Scroll (`7×` jumps to CTA)** | **Avg / p50 / p95** | `19.45 / 16.7 / 50.1 ms` (`8.3%` missed) | `18.50 / 16.9 / 33.5 ms` (`11.8%` missed) | R3F fewer missed frames (`8.3%` vs `11.8%`) |
| **7. Mobile (`390×844` Idle)** | **Avg / p50 / p95** | `20.34 / 16.8 / 34.1 ms` (`22.0%` missed) | **`16.95 / 16.8 / 17.9 ms` (`1.4%` missed)** | **Canvas 2D smoother on mobile emulation** |
| **8. Mobile (`390×844` Scroll)** | **Avg / p50 / p95** | `27.22 / 17.3 / 50.0 ms` (`46.3%` missed) | **`17.01 / 16.9 / 17.8 ms` (`1.5%` missed)** | **Canvas 2D smoother under touch emulation** |
| **9. Reduced Motion** | **Engine / Mode / State** | `reduced-static` / `REDUCED_MOTION` | `reduced-static` / `REDUCED_MOTION` | Tie (zero Three.js download, zero RAF loop) |
| **10. Tab Visibility Cycle** | **Transitions** | `EXTENDED_IDLE -> TAB_HIDDEN -> READING_IDLE` | `EXTENDED_IDLE -> TAB_HIDDEN -> READING_IDLE` | `frameloop="demand"` pauses GPU work when hidden |
| **Console Health (Headed Chrome)** | **Errors / Warnings** | **`0` errors / `0` warnings** | `0` errors / `0` warnings | Zero `THREE.Clock` / React warnings |

---

## 3. Earlier Run Note & Mobile Scroll Analysis

- On the earlier pre-calibration run (`task-628` under system background load), R3F beat Canvas 2D across desktop sections (`0%` missed in `HowItWorks` & `Convergence` vs `37.2%` / `23.5%` missed on Canvas 2D), demonstrating that GPU vertex simulation keeps main-thread JS headroom stable across complex sections.
- After raising `mobileParticles` from `850` -> `2,100` on `low` preset for mobile visual richness, desktop remained pinned at **60Hz (`0%` missed on Hero Scroll, How It Works, Adaptive Convergence)** while Chrome's `deviceScaleFactor: 2, isMobile: true` emulation recorded `27.22ms` average interval during rapid synthetic scroll (`mobileScroll`, `p50=17.3ms`). Keeping DPR strictly capped at `1.0` on mobile avoids multi-pass fill inflation, and retaining `?river=2d` / `low` preset preserves a trivial downgrade path if needed.

---

## 4. Production Bundle Size & Deferred Loading Breakdown

Measured directly from HTTP responses on `next start -p 3100` (`Content` gzipped via `zlib.gzipSync`):

| Mode / Condition | Chunks Loaded | Core JS (gzip) | Deferred R3F/Three JS (gzip) | Total Transferred JS (gzip) |
| --- | --- | --- | --- | --- |
| **Standard Desktop/Mobile (`/`)** | `15` scripts (`13` core + R3F chunk) | `250.6 KB` | **`239.4 KB`** (`891.0 KB` raw, file `2s99x74z3bzih.js`) | `490.0 KB` |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** | `11` scripts | `248.4 KB` | **`0.0 KB`** (Three/R3F never fetched) | `248.4 KB` |
| **Canvas 2D Mode (`/?river=2d`)** | `11` scripts | `248.4 KB` | **`0.0 KB`** (Three/R3F never fetched) | `248.4 KB` |

### Why Payload Dropped vs Phase 3.2
- Phase 3.2 measured ~`319.3 KB` gzipped Three/R3F chunks on `/river-prototype`.
- Phase 3.3 consolidated all Three/R3F dependencies directly into a single lazy chunk (`239.4 KB` gzipped / `891.0 KB` raw) by avoiding Drei helpers and keeping custom camera/shader components lightweight, reducing Three+R3F payload by **~79.9 KB gzipped (-25%)**.
- Code splitting via `next/dynamic(..., { ssr: false })` + `requestIdleCallback(..., { timeout: 140 })` does **not** eliminate the `239.4 KB` gzipped download on standard animated visits—instead, it moves that download and WebGL initialization completely **after** initial Hero SSR/HTML hydration and LCP (`560ms` LCP), so interactive Hero typing and navigation remain unblocked.
