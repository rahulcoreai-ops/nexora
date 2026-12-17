# NEXORA — Phase 3.7 Visual Acceptance Report

## 1. Unified Desktop, Tablet & Mobile Parity Check

Measured and visually inspected in Headed Google Chrome against `next build` + `next start -p 3100` (`verify-p37/*.png`, `verify-p37.json`):

| Viewport | Theme | Observed Lifecycle Sequence | Globe Motion (`650ms` Canvas Diff) | Visual Notes |
| :--- | :--- | :--- | :--- | :--- |
| `1440×900` | Dark & Light | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` (Dark & Light) | Recognizable 3D Globe in upper pocket; visible differential rotation and sweep into braided Hero & 4-channel How It Works streams. |
| `1280×800` | Dark | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` | Complete sphere unobstructed between Hero badge/heading and Workspace bezel. |
| `1024×768` | Dark | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` | Full sphere & braided River aligned cleanly above/beside UI. |
| `768×1024` | Dark | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` | Upper-right Globe transitions cleanly into paired twin braided channels across How It Works cards (`768x1024-dark-8-river-dist.png`). |
| `430×932` | Dark | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` | Full sphere visible right-upper Hero; curved diagonal morph -> sinuous braided River (`overflow: false`). |
| `390×844` | Dark & Light | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` (Dark & Light) | SSR SVG `300`-sample sphere cross-dissolves cleanly into spinning WebGL Globe (`cx = 289, cy = 208`), morphs smoothly (`morph50`), and flows across Hero, How It Works, Adaptive Intelligence, and Playground without collapsing into a vertical center stripe. |
| `360×780` | Dark | `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | `true` | Zero horizontal clipping (`overflow: false`), readable Hero copy, curved braided River across cards. |

---

## 2. Final Acceptance Gate Matrix

1. **Desktop and mobile show the same Globe -> Morph -> River sequence:** PASS (all 9 runs recorded identical 5-step transition trace).
2. **Mobile initially displays a recognizable particle Globe:** PASS (`390x844-dark-1-init.png`, `2-globe-a.png`, `390x844-light-2-globe-a.png`).
3. **Globe has crisp, living orbital rotation & breathing motion:** PASS (`globeMotionDetected: true` verified via pixel buffer delta across 650 ms on all 9 viewport/theme runs).
4. **Mobile River no longer collapses into a narrow vertical dotted line:** PASS (sinuous braided ribbons verified visually across `390x844-dark-7-river-hero.png` through `10-river-play.png` and programmatically `mobSpan > 0.14`).
5. **Zero blank intervals, zero duplicate canvases, `0` horizontal overflows, `0` Chrome errors:** PASS (`verify-p37.json` & `18/18` Playwright suite).
