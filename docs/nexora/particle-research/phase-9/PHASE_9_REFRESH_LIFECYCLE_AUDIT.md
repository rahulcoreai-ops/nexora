# Phase 9 — Refresh Lifecycle Audit

## 1. End-to-End Lifecycle Sequence
| Stage | Engine (`data-river-engine`) | Lifecycle (`data-river-lifecycle`) | Visual State |
| :--- | :--- | :--- | :--- |
| SSR / Initial Paint | `ssr-globe-bootstrap` | `BOOTSTRAP` | Flat SVG Globe (`1095` `<circle>`s desktop / `628` mobile), `rotY = 0.42`, radial glow `0.24` |
| Hydration + Idle Defer | `ssr-globe-bootstrap` | `BOOTSTRAP` | `RiverRenderer` schedules `RiverCanvas3D` dynamic import (`requestIdleCallback` timeout `140ms` / `32ms` fallback) |
| WebGL Mount | `r3f-webgl` | `GLOBE_FORMING` | `createRiverLoadingState` starts at `globeRotationRad = 0.42`, `formationProgress = 0.88`; SVG overlay remains `opacity: 1` |
| First Visible Frames (`>= 2`) | `r3f-webgl` | `GLOBE_FORMING` | `handleFirstVisibleFrame` starts `420ms` cross-dissolve (`data-river-bootstrap-overlay="fading"`) |
| Overlay Dismissed | `r3f-webgl` | `GLOBE_ACTIVE` | `bootstrapDismissed = true`; WebGL Globe holds at `formationProgress = 1.0`, `morphProgress = 0` |
| Ready Hold Complete | `r3f-webgl` | `MORPHING_TO_RIVER` | `morphProgress` eases `0 -> 1` over `1050ms` along `128×4` LUT |
| Settled | `r3f-webgl` | `RIVER_ACTIVE` | Continuous River of Intelligence with scroll + pointer wake + Organic Curl |

## 2. Observed Baseline vs Final Transition
- **Baseline (`1440×900`):** `BOOTSTRAP` (`494` crisp SVG dots) -> `GLOBE_FORMING` (sudden scale drop to `0.24` formation / `rotY = 0`) -> `GLOBE_ACTIVE` -> `MORPHING_TO_RIVER` -> `RIVER_ACTIVE`.
- **Final (`1440×900`):** `BOOTSTRAP` (`1095` luminous SVG circles + radial aura) -> `GLOBE_FORMING` (aligned `rotY = 0.42`, `formationProgress = 0.88 -> 1.0`, `420ms` cross-dissolve) -> `GLOBE_ACTIVE` -> `MORPHING_TO_RIVER` -> `RIVER_ACTIVE`.
