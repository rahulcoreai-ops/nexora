# NEXORA — River of Intelligence: Runtime Performance & Responsive Audit

**Measurement Environment:** Production build (`next build` + `next start`) in headed Chromium (`headless: false`) on macOS.  
**Note on Metrics:** Frame intervals were sampled via `requestAnimationFrame` on the browser main thread over a 2-second `RIVER_ACTIVE` window; GPU-side shader execution times are not directly exposed by WebGL without `EXT_disjoint_timer_query_webgl2` and are therefore not fabricated.

---

## 1. Measured Runtime Frame Timing (`1440×900`, Dark Theme, High Preset)

| Metric | Measured Value | Notes |
|---|---|---|
| Sampled Frames (2.0s) | `120` | `requestAnimationFrame` loop |
| Mean Frame Interval | `16.72 ms` | ~`59.8 FPS` |
| P95 Frame Interval | `17.50 ms` | Well under `33.3 ms` budget |
| Max Frame Interval | `33.80 ms` | Single minor spike (`framesOver32ms: 1`) |
| Frames `> 50 ms` | `0` | Zero major jank |
| Console / Page / Network Errors | `0 / 0 / 0` | Across all audited flows |

---

## 2. Lifecycle Timings (`1440×900` Hard Refresh, Headed Chromium)

| Milestone | Wall-Clock Time | Observed Attributes |
|---|---|---|
| Initial Paint | `0–1098 ms` | `ssr-globe-bootstrap`, `BOOTSTRAP`, `canvasCount: 0` |
| R3F WebGL Mount | `3852 ms` | `r3f-webgl`, `INITIALIZING`, `overlay: "active"`, `canvasCount: 1` |
| Globe Forming | `5488 ms` | `r3f-webgl`, `GLOBE_FORMING`, `overlay: "active"`, `canvasCount: 1` |
| Globe Active | `6818 ms` | `r3f-webgl`, `GLOBE_ACTIVE`, `overlay: null`, `canvasCount: 1` |
| Morphing to River | `7814 ms` | `r3f-webgl`, `MORPHING_TO_RIVER`, `canvasCount: 1` |
| River Active | `9059 ms` | `r3f-webgl`, `RIVER_ACTIVE`, `canvasCount: 1` |

---

## 3. Responsive Viewport Matrix (7 Viewports Verified in Headed Chromium)

### Configured Quality Presets (`river-section-config.ts:95-141`)
- **High (`1440×900`, `1280×800`, `1024×768`):** `6400` desktop particles (`5120` if `hardwareConcurrency <= 4`), `maxDpr: 1.5`, `pointSizeScale: 1.0`, `enableForegroundLayer: true`.
- **Medium (`768×1024` tablet, `430×932` / `390×844` / `360×780` mobile):** `3200` tablet / `2850` mobile particles (`×0.8` if `cores <= 4`), `maxDpr: 1.25` (tablet) / capped to `1` on mobile (`river-canvas-3d.tsx:177`), `pointSizeScale: 1.05`, `enableForegroundLayer: true`.
- **Low (adaptive step-down after 40 slow active-scroll frames > 32ms):** `3200` desktop / `2400` tablet / `2400` mobile, `maxDpr: 1`, `pointSizeScale: 1.06`, `enableForegroundLayer: false`.

### Globe Tier Profiles (`river-globe-geometry.ts:13-35`)
- **Desktop:** `radiusWorld: 1.06`, `center: (-2.26, 2.62)`, `cameraZ: 9.8`, `globeAlphaScale: 0.80`
- **Tablet:** `radiusWorld: 1.08`, `center: (2.15, 2.02)`, `cameraZ: 10.1`, `globeAlphaScale: 0.74`
- **Mobile:** `radiusWorld: 0.62`, `center: (1.44, 3.68)`, `cameraZ: 10.4`, `globeAlphaScale: 0.76`

### Headed Chromium Viewport Observations (`dpr = 1` in headless/emulated DPR context)

| Viewport | Preset (`data-river-quality`) | Engine | Canvas Count | Canvas Size (px) | Horizontal Overflow |
|---|---|---|---|---|---|
| `1440×900` | `high` | `r3f-webgl` | `1` | `1440 × 900` | `false` |
| `1280×800` | `high` | `r3f-webgl` | `1` | `1280 × 800` | `false` |
| `1024×768` | `high` | `r3f-webgl` | `1` | `1024 × 768` | `false` |
| `768×1024` | `medium` | `r3f-webgl` | `1` | `768 × 1024` | `false` |
| `430×932` | `medium` | `r3f-webgl` | `1` | `430 × 932` | `false` |
| `390×844` | `medium` | `r3f-webgl` | `1` | `390 × 844` | `false` |
| `360×780` | `medium` | `r3f-webgl` | `1` | `360 × 780` | `false` |

---

## 4. Theme Adaptation, Canvas Isolation & Stability

- **Dark / Light Theme Switching:**
  - `MutationObserver` on `document.documentElement` (`data-theme`) updates `themeMode` in `useRiverMotionController` without remounting `<Canvas>` or losing the WebGL context.
  - Verified in headed Chromium: `canvasCountBeforeTheme = 1`, `lightAttr = { theme: "light", canvasCount: 1, engine: "r3f-webgl" }`, `canvasCountAfterRestore = 1`.
  - Material `blending` switches cleanly between `THREE.AdditiveBlending` (Dark) and `THREE.NormalBlending` (Light).
- **Floating AI Chatbot Coexistence:**
  - Verified opening `NEXORA Assistant` (`chatbotOpen = true`): `canvasCountWithChatbotOpen = 1`, `riverEngine = "r3f-webgl"`. Zero extra `<canvas>` elements or layout conflicts.
- **Offscreen & Hidden-Tab Suspension:**
  - `frameloop` switches from `"always"` to `"demand"` when `prefersReducedMotion || isHidden || isBelowFooter` (`river-canvas-3d.tsx:179`).
- **Reduced Motion & Fallback:**
  - `prefers-reduced-motion: reduce`: `engine = "reduced-static"`, `canvasCount = 0`.
  - `?river=2d`: `canvasCount = 1`, `mode = "animated"` (Canvas 2D fallback).
- **Context Loss & Resource Disposal:**
  - `webglcontextlost` calls `event.preventDefault()`, updates lifecycle to `STATIC_FALLBACK`, and triggers Canvas 2D fallback; `webglcontextrestored` re-uploads the `128×4` LUT texture; `disposeRiverGpuResources()` cleans up geometry, material, and texture on unmount.

---

## 5. Known Bottlenecks & Limitations

1. **Multi-Stage Wall-Clock Intro Duration (~9.1s on desktop, longer on Slow 3G):** `requestIdleCallback` + `formationDurationMs (560)` + `minGlobeHoldMs (1050)` + `morphDurationMs (1050)` plus bundle parse time can stretch `RIVER_ACTIVE` arrival past `15s` under Slow 3G + CPU contention (observed in Playwright E2E #17 when running parallel workers).
2. **Mobile DPR Hard Cap (`maxDpr = 1`):** Deliberate fill-rate safeguard on mobile (`<768px`), which slightly softens particle edges on high-DPI phones.
3. **Shader Material Recreation on Theme Switch:** Because `themeMode` is in the `useEffect` dependency array of `materialRef` (`river-particles-3d.tsx:180`), switching themes disposes and recreates the `ShaderMaterial` + `DataTexture` (needed to change `blending` between `AdditiveBlending` and `NormalBlending`), though without recreating the `<Canvas>` or WebGL context.
