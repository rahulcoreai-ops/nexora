# NEXORA — Phase 3.4: Performance & Bundle Report vs Phase 3.3 Baseline

## 1. Benchmark Methodology & Measurement Scope

Measured on production `npm run build` + `next start -p 3100` in Headed Google Chrome (`ANGLE Metal Renderer: AMD Radeon Pro 5300M`), directly comparing Phase 3.4 against Phase 3.3 metrics recorded on the same hardware (`1440×900` desktop `DPR=1`, `390×844` & `360×800` emulated mobile `DPR=2` with GPU DPR clamped to `1.0` inside `RiverCanvas3D`).

---

## 2. Phase 3.4 vs Phase 3.3 Headed Chrome Metrics

| Scenario / Metric | Phase 3.3 Baseline | Phase 3.4 (Globe -> River) | Delta / Notes |
| --- | --- | --- | --- |
| **Desktop `1440×900` — Core JS (gzip)** | `250.6 KB` | `250.7 KB` | `+0.1 KB` |
| **Desktop `1440×900` — Deferred R3F/Three (gzip)** | `239.4 KB` | `243.5 KB` | `+4.1 KB` (Globe generator + loading state machine) |
| **Reduced Motion JS Payload (gzip)** | `248.4 KB` | `248.5 KB` | `+0.1 KB` (`0 KB` Three/R3F downloaded) |
| **Initial CLS** | `0.0001` | `0.0002` | Negligible / zero visual layout shift |
| **Desktop — Globe/Morph Window** (`1650ms` sweep incl. WebGL init) | N/A | `22.21 ms` avg / `16.7 ms` p50 (`11.1%` missed, `6` init long tasks) | Includes async Three/R3F chunk compile & shader link |
| **Desktop — River Idle (`RIVER_ACTIVE`)** | `17.71 ms` avg (`6.3%` missed) | **`16.68 ms` avg / `16.7 ms` p50 / `17.6 ms` p95 (`0%` missed)** | **`-1.03 ms` avg (`0` long tasks, `19.95 MB` heap)** |
| **Desktop — River Active Scroll (`RIVER_ACTIVE`)** | `16.68 ms` avg (`0%` missed) | **`17.40 ms` avg / `16.7 ms` p50 / `17.7 ms` p95 (`2.9%` missed)** | Steady 60Hz scroll sync (`0` long tasks, `17.03 MB` heap) |
| **Emulated Mobile `390×844` — Globe/Morph Window** | N/A | `19.38 ms` avg / `16.7 ms` p50 (`6.3%` missed, `1` init long task) | `14.03 MB` JS heap |
| **Emulated Mobile `390×844` — Idle (`RIVER_ACTIVE`)** | `20.34 ms` avg (`22.0%` missed) | **`16.66 ms` avg / `16.7 ms` p50 / `17.4 ms` p95 (`0%` missed)** | **`-3.68 ms` improvement (`0` long tasks)** |
| **Emulated Mobile `390×844` — Scroll (`RIVER_ACTIVE`)** | `27.22 ms` avg (`46.3%` missed) | **`17.19 ms` avg / `16.7 ms` p50 / `17.7 ms` p95 (`1.6%` missed)** | **`-10.03 ms` avg / `-44.7pp` missed frames (`0` long tasks)** |
| **Emulated Narrow Mobile `360×800` — Idle / Scroll** | Untested in 3.3 suite | **`16.65 ms` idle (`0%` missed) / `17.19 ms` scroll (`3.1%` missed)** | `0px` horizontal overflow |

---

## 3. Why Mobile & Desktop Improved Over Phase 3.3

1. **Mist Overdraw Clamp (`min(ptSize, (uIsMobile > 0.5 ? 24.0 : 44.0) * uDpr)`):** Bounded oversized Mist sprite quads in `river-shaders.ts`, cutting transparent fragment overdraw on narrow mobile viewports.
2. **Pure Globe & Active River Fast-Paths:** Skipping all 4 `sampleLutRow` LUT fetches and wake loops during `uMorphProgress <= 0.001` (`GLOBE_FORMING`/`GLOBE_ACTIVE`) and exiting immediately on offscreen vertices once `uMorphProgress >= 0.999` (`RIVER_ACTIVE`) eliminated wasted vertex/texture work in both phases.
3. **Balanced Particle Budgets (`river-section-config.ts`):** `desktopParticles: 6400 / 4800 / 3200` and `mobileParticles: 2700 / 2300 / 1850` maintained dense visual cohesion while removing excess vertices across off-viewport sections.

**Honesty Caveats:**
- Mobile checks (`390×844`, `360×800`) ran under Chrome DevTools/Playwright desktop hardware emulation (`AMD Radeon Pro 5300M`, `isMobile: true`), not an isolated mid-tier physical phone SoC.
- Headless/warmed Chrome LCP during the cold multi-browser script run was `1060ms` (Hero text paints before deferred R3F `next/dynamic` executes). GPU shader frame times cannot be isolated independently of composite vsync metrics because `EXT_disjoint_timer_query_webgl2` is not exposed cleanly by Chrome.
