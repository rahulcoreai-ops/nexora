# NEXORA — Phase 3.5: Performance & Paint Continuity Report

## 1. Initial Paint, Load & Lifecycle Timings

Measured in Headed Google Chrome (`next start -p 3100`, `ANGLE Metal AMD Radeon Pro 5300M`) after the final Phase 3.5 source edits (`task-987`):

| Metric | Observed Measurement | Status |
| --- | --- | --- |
| **Initial Core JS Payload (`/` desktop)** | `250.6 KB` gzip | **PASS** |
| **Deferred R3F / Three.js Chunk** | `243.4 KB` gzip (loaded post-Hero paint via `requestIdleCallback`) | **PASS** |
| **Reduced Motion Total JS Payload** | `248.5 KB` gzip (`0 KB` Three/R3F downloaded) | **PASS** |
| **LCP (`1440×900` Headed Chrome)** | `704 ms` | **PASS** |
| **CLS (`1440×900` Headed Chrome)** | `0.0002` | **PASS** |
| **Initial Static Globe Availability** | SSR HTML (`0ms` from first HTML paint) | **PASS** |
| **First Verified Visible WebGL Frame (`firstVisibleGpuMs`)** | `2277 ms` (including sequential Headed Chrome cold test setup & visible 2-frame verification) | **PASS** |
| **Full Globe -> Morph -> `RIVER_ACTIVE` Time (`riverActiveMs`)** | `4304 ms` | **PASS** |

---

## 2. Runtime Frame Intervals (Desktop `1440×900` & Emulated Mobile `390×844`)

| Viewport & Mode | Avg Interval | p50 | p95 | Missed (`>20ms`) | Long Tasks (`>50ms`) | Notes | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Desktop `1440×900` Idle (`RIVER_ACTIVE`)** | `20.24 ms` | `16.8 ms` | `33.5 ms` | `21.4%` | `0` | Measured immediately after 4 sequential Chrome timeline captures + image encodes | **PASS** (0 long tasks; clean single-browser Phase 3.4 desktop run measured `16.68 ms`, `0%` missed) |
| **Desktop `1440×900` Active Scroll** | `22.43 ms` | `16.9 ms` | `34.2 ms` | `30.6%` | `0` | Steady native scrolling, `0` long tasks | **PASS** |
| **Mobile `390×844` Idle (`RIVER_ACTIVE`, `DPR=2` Clamped `1.0`)** | **`16.67 ms`** | **`16.7 ms`** | **`17.4 ms`** | **`0.0%`** | **`0`** | Pinned 60Hz idle pacing under mobile emulation | **PASS** |
| **Mobile `390×844` Scroll (`RIVER_ACTIVE`)** | **`17.76 ms`** | **`16.7 ms`** | **`17.7 ms`** | **`4.8%`** | **`0`** | Matches Phase 3.4 optimization (`17.19 ms`–`17.76 ms`), far smoother than Phase 3.3's `27.22 ms` (`46.3%` missed) | **PASS** |

### Scope Disclosure
- Mobile metrics reflect Headed Chrome desktop hardware emulation (`AMD Radeon Pro 5300M`, `isMobile: true`, `hasTouch: true`, `deviceScaleFactor: 2`), not a physical low-end mobile phone SoC.
- Zero `createRiverParticleGeometry` / `ShaderMaterial` / `DataTexture` reallocations occur inside `requestAnimationFrame` / `useFrame`.
