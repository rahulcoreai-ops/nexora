# River of Intelligence — Performance, Accessibility & Verification Plan

**Phase:** Phase 0 Blueprint  
**Note on Metrics:** All frame-time, bundle-size, and memory figures below represent **engineering design targets and guardrails** to be profiled in Chromium during Phase 3 verification—not fabricated historical measurements.

---

## 1. Frame Budget & GPU / Main-Thread Guardrails

- **Target Render Frame Budget:** `<= 2.5ms` JavaScript + Canvas 2D draw work per `16.6ms` frame (`60fps`), leaving `> 13ms` headroom for Next.js React interactions, Motion UI reveals, and compositor glass blur passes.
- **Zero React Re-Renders on Scroll/Animation:**  
  All particle state, physics integration, and scroll `MotionValue` sampling occur inside an imperative module (`rAF` callback) using pre-allocated typed arrays or object pools—zero `useState`, zero React context updates per frame.
- **Zero Per-Frame Garbage Collection:**  
  Particle arrays allocate once on viewport breakpoint initialization; particles wrap back to upstream waypoints in place (`particle.t = 0`) rather than constructing new objects or closures inside `rAF`.
- **No Expensive Live Filters Inside Draw Loop:**  
  - **Prohibited inside `rAF`:** `ctx.shadowBlur`, per-particle `ctx.createRadialGradient()`, CSS `filter: blur(...)` animations, or `getBoundingClientRect()` polling on every frame.
  - **Approved alternative:** Pre-render 2–3 cached sprite stamps (`32×32px` offscreen canvas) whenever `data-theme` changes and composite particles strictly via `ctx.drawImage(sprite, ...)` with global alpha batching.
- **Selective `backdrop-filter` Coexistence:**  
  NEXORA already uses `backdrop-filter: blur(12px..30px)` on `.nx-glass-nav`, `.nx-glass-shell`, `.nx-glass-panel`, and `.nx-workflow-card`. Keeping the River `<canvas>` as a single fixed non-blurred backdrop layer at `z-0` avoids stacking multiple overlapping `backdrop-filter` passes, while ensuring `theme-transition-overlay` (`z-[9999]`) continues to switch themes in `< 2ms` synchronously without View Transitions snapshot stalls.
- **Bundle Size Target:** Zero new npm runtime dependencies (`motion`, `@animateicons/react`, and `next-themes` remain unchanged). Proposed client island footprint target: `< 6 KB` gzipped.

---

## 2. Lifecycle, Offscreen & Battery Optimization Rules

1. **DPR Clamping:**  
   Canvas backing resolution clamps `dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)`, avoiding redundant `4x–9x` pixel fill costs on Retina displays.
2. **Page Visibility Gating:**  
   Subscribe to `document.visibilitychange`. When `document.hidden === true`, cancel `rAF` immediately and resume only when the tab regains visibility (clamping `dt <= 32ms` to prevent jump spikes).
3. **Viewport Window Culling:**  
   Although the fixed canvas covers `100vw × 100vh`, each particle checks whether its world-space Y coordinate lies within `[scrollY - 60, scrollY + viewportHeight + 60]` before any sprite draw call executes (`~15–45` visible particles drawn per frame out of the full page pool).
4. **Footer / Below-Content Auto-Pause:**  
   When `scrollY` reaches bottom-most `SiteFooter` where river alpha tapers to `0`, suspend `rAF` automatically until the user scrolls back upward into `#get-started`.
5. **Reduced-Motion Instant Static Mode:**  
   Bind `useReducedMotion()` + live `matchMedia("(prefers-reduced-motion: reduce)")` listener:
   - Never start `rAF` while reduced motion is enabled.
   - Render a clean single static frame matching scroll/landmark geometry (or toggle to lightweight static SVG path), immediately freeing CPU & GPU.
6. **Hardware Concurrency / Mobile Cap:**  
   Automatically scale pool density by viewport width (`<= 32` particles visible on `< 768px`, `<= 55` on `768px–1023px`, `<= 85` on `>= 1024px`). When `navigator.hardwareConcurrency <= 4`, trim density by an additional `25%`.

---

## 3. Dual-Theme & Readability Guarantees

| Concern | Safeguard |
|---|---|
| **Pricing Table & Typography Legibility** | Enforce a strict ceiling (`alpha <= 0.10` Dark, `<= 0.07` Light) across `#pricing`, keeping center columns behind `.nx-glass-panel` / `Card` text effectively quiet. |
| **Light Theme Contrast** | Pre-rendered Light-theme sprite atlas derives from `--nx-accent` (`#526B2D`) with soft translucent sage mist instead of harsh dark dots or inverted neon strokes against Ivory (`#F6F7F3`). |
| **Reduced Transparency Preference** | Under `@media (prefers-reduced-transparency: reduce)`, drop subtle ribbon bloom and keep crisp low-alpha vector flow lines behind solid surface cards. |
| **Screen Readers & Keyboard Navigation** | Canvas root carries `aria-hidden="true"`, `tabIndex={-1}`, and `pointer-events-none`. Never steals focus, never traps scroll, never blocks links/buttons. |

---

## 4. Testing & Profiling Strategy

### 4.1 Unit & Component Tests (Vitest — `src/tests/`)
- **Pure Geometry & Field Tests (`river-spline.test.ts`):** Verify continuous `sampleRiverSpine` coordinates stay finite and normalized across `0..1`, confirm `HowItWorks` produces 4 distinct aligned branch offsets on desktop vs 1 centered trunk on mobile, and confirm `Pricing` stage factor clamps alpha `<= 0.10`.
- **Lifecycle & Hook Stability Tests:**
  - Verify `RiverOfIntelligenceCanvas` cleans up `requestAnimationFrame`, `ResizeObserver`, `MutationObserver`, `matchMedia`, and `visibilitychange` listeners on unmount (`vi.spyOn` verification).
  - Verify **zero React Hook dependency warnings** across theme toggles, viewport resizes, and reduced-motion toggles.
  - Verify `rAF` is **never scheduled** when `(prefers-reduced-motion: reduce)` matches.

### 4.2 Browser & Real-Device Verification (Playwright — `e2e/landing.spec.ts`)
- Verify across all **7 required viewports**: `1440px`, `1280px`, `1024px`, `768px`, `430px`, `390px`, `360px` with zero horizontal overflow (`scrollWidth <= clientWidth`).
- Verify `Dark` and `Light` visual snapshots across Hero, How NEXORA Works, Adaptive Intelligence, Playground, Pricing, and Final CTA.
- Verify `ThemeToggle` instant radial reveal completes with zero canvas freeze or contrast breakage.
- Verify interactive controls (`WorkspaceSearchDialog`, `HowItWorks` `Execute` button, `Academy` tabs, `Playground` prompt save) remain 100% clickable (`canvas` never intercepts pointer events).
- Verify `reducedMotion: "reduce"` browser context produces static geometry with `0` uncaught errors and `0` console errors/warnings.

### 4.3 Runtime Profiling Gate (Pre-Approval of Phase 3 Completion)
Run headless Chromium / Chrome DevTools performance timeline over a smooth full-page scroll from `#top` to `<footer>` on production `next start`:
- Measure actual long tasks (`> 50ms`), JS frame scripting duration, Cumulative Layout Shift (`CLS === 0`), and heap stability across repeated scroll passes.
- Report real observed timings honestly alongside DevTools/Playwright artifacts—never estimate or extrapolate unmeasured FPS numbers.
