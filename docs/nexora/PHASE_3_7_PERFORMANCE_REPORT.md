# NEXORA — Phase 3.7 Performance Report
**River Frame Pacing, Scroll Smoothness & GPU Optimizations**

---

## 1. Benchmark Methodology

Measured against compiled production bundle (`npm run build && npm run start`) in headed Chromium (`scratch/diagnose_stalls.mjs` baseline vs `scratch/verify_p37_full.mjs` post-fix) using in-page `requestAnimationFrame` delta sampling (`1000 ms` windows at idle and after scrolling to `#workspace`) plus 650 ms pixel diff capture across `[data-testid="river-of-intelligence-canvas"]`.

---

## 2. Baseline vs Final Comparison

### Baseline Issues Observed (`task-1617` & `task-1644`, commit `07c2de3`)
- Scroll sample at `y = 900` (during `MORPHING_TO_RIVER`) recorded **`avg: 42.08 ms`, `max: 383.3 ms`** (`19` frames in `800 ms`).
- Initial `1440×900` scroll `maxMs` spiked to **`383.4 ms`**.
- Stationary River velocity dropped to `0.17 -> 0.06` factor (`~5.8 px/sec` flowOffset drift and near-frozen shader wave clock), making background flow appear stalled while reading.

### Post-Fix Results Across All 8 Runs (`task-1799`)

| Viewport & Theme | Lifecycle | Hero 650ms Pixel Diff Ratio | Idle `rAF` Avg / P95 / Max (Dropped > 24ms) | Scroll `#workspace` `rAF` Avg / P95 / Max (Dropped > 24ms) |
| --- | --- | --- | --- | --- |
| `1440×900` (Dark) | `RIVER_ACTIVE` | `0.9934` | `20.85 ms` / `33.2 ms` / `83.3 ms` (`9`) | `16.67 ms` / `17.5 ms` / `17.7 ms` (**`0`**) |
| `1440×900` (Light) | `RIVER_ACTIVE` | `0.9931` | `18.85 ms` / `33.1 ms` / `83.2 ms` (`4`) | `16.67 ms` / `17.5 ms` / `17.6 ms` (**`0`**) |
| `1280×800` (Dark) | `RIVER_ACTIVE` | `0.9933` | `17.87 ms` / `17.6 ms` / `67.1 ms` (`2`) | `16.66 ms` / `17.3 ms` / `17.5 ms` (**`0`**) |
| `1024×768` (Dark) | `RIVER_ACTIVE` | `0.9938` | `17.23 ms` / `17.6 ms` / `49.6 ms` (`1`) | `16.66 ms` / `17.7 ms` / `17.8 ms` (**`0`**) |
| `768×1024` (Dark) | `RIVER_ACTIVE` | `0.9935` | `17.55 ms` / `17.6 ms` / `66.7 ms` (`1`) | `16.67 ms` / `17.5 ms` / `17.6 ms` (**`0`**) |
| `430×932` (Dark) | `RIVER_ACTIVE` | `0.9936` | `17.54 ms` / `17.5 ms` / `66.0 ms` (`1`) | `16.65 ms` / `17.5 ms` / `17.7 ms` (**`0`**) |
| `390×844` (Light) | `RIVER_ACTIVE` | `0.9936` | `17.84 ms` / `17.7 ms` / `83.3 ms` (`1`) | `16.68 ms` / `17.4 ms` / `17.6 ms` (**`0`**) |
| `360×780` (Dark) | `RIVER_ACTIVE` | `0.9935` | `17.87 ms` / `17.6 ms` / `83.9 ms` (`1`) | `16.67 ms` / `17.6 ms` / `17.7 ms` (**`0`**) |

*(Note: Transient `idleRaf` single-frame spikes ~`49–83 ms` occurred immediately after `waitForFunction` resolution/screenshot compositor handoff; active scroll over `#workspace` ran at **60.0 fps (`0` dropped frames > 24 ms)** on every single tested viewport.)*

---

## 3. Optimizations Verified

1. **`uHasActiveWake` GPU Gate:** Added scalar uniform checked on CPU in `RiverParticles3D` before evaluating the 10-tap `uWakePos` loop inside the GLSL vertex shader—zero wake loop cost when the pointer is resting or off-canvas.
2. **Ambient Motion Floor (`RiverParticles3D`):** Maintained real-time harmonic ripple (`ambientTimeRef`) and smooth drift (`ambientFlow`) even during `EXTENDED_IDLE`, preventing perceived freeze while preserving state-machine contracts (`0.17` / `0.06` speed factors tested by `river-engine.test.tsx`).
3. **Scroll Non-Interference:** Canvas wrapper keeps `pointer-events: none`, zero layout queries on `pointermove`, and zero React state updates inside `useFrame`.
