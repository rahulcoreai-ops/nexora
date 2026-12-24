# NEXORA — Refresh-to-Globe-to-River Complete Lifecycle

This document traces the exact chronological execution from a hard browser refresh (`/`), through SSR paint, React hydration, R3F WebGL initialization, Particle Globe formation, Globe-to-River morph, and continuous River activation.

---

## 1. Chronological Execution Flow

### Stage A — Initial Browser Paint (`t = 0 ms` to hydration)
- **Source:** `src/components/river/river-renderer.tsx:160-171`, `src/components/river/river-fallback.tsx:91-216`
- **Mechanism:** `RiverRenderer` uses `useSyncExternalStore` (`mounted === false` on SSR and first hydration pass) to render `<RiverStaticFallback variant="globe-bootstrap" />`.
- **Visual Output:** An immediate, zero-JS SVG dot-projected 3D Globe (`DESKTOP_GLOBE_DOTS = 520`, `TABLET_GLOBE_DOTS = 340`, `MOBILE_GLOBE_DOTS = 300`) generated deterministically from the exact same `computeGlobePoint()` math used by the WebGL shader, wrapped in `.nx-globe-bootstrap-layer` (`opacity` breathing `0.92 <-> 1.0`, `3.6s`).
- **Observed Headed Chromium (`1440×900`):**
  - `initialPaint`: `engine = "ssr-globe-bootstrap"`, `lifecycle = "BOOTSTRAP"`, `mode = "animated"`, `canvasCount = 0`.
  - Zero blank background, zero CLS, zero flash.

### Stage B — React Hydration & Deferred WebGL Initialization
- **Source:** `src/components/river/river-renderer.tsx:96-131`, `src/components/river/r3f/river-canvas-3d.tsx:166-247`
- **Mechanism:**
  1. Once `mounted === true`, `RiverRenderer` schedules `import("@/components/river/r3f/river-canvas-3d")` via `window.requestIdleCallback(..., { timeout: 140 })` (or `setTimeout(..., 32)` fallback) so Hero LCP is not blocked by Three.js bundle parsing.
  2. `RiverCanvas3D` mounts `<Canvas dpr={[1, maxDpr]} gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}>` with `onCreated` setting `gl.setClearColor(0x000000, 0)` and calling `markWebglReady(true)`.
  3. `RiverParticles3D` allocates `BufferGeometry` (`createRiverParticleGeometry`), `DataTexture` (`128×4` `FloatType`), and `ShaderMaterial` (`createRiverShaderUniforms`) inside `useEffect`, then uploads the initial DOM landmark LUT (`updateRiverLutTexture`).
  4. **Seamless Cross-Dissolve:** `RiverStaticFallback` stays visible (`data-river-bootstrap-overlay="active"`) **over/alongside** the canvas until `RiverParticles3D` verifies `hasContext && resizedToViewport && hasVisibleAlpha && visibleFramesRef.current >= 2` (`river-particles-3d.tsx:277-289`), then triggers `onFirstVisibleFrame()` -> `fadingOut = true` (`320ms` CSS opacity transition) -> unmount.
- **Observed Headed Chromium (`1440×900`):**
  - `t = 1098 ms`: `ssr-globe-bootstrap` / `BOOTSTRAP` (`canvasCount = 0`)
  - `t = 3852 ms`: `r3f-webgl` / `INITIALIZING`, `overlay = "active"`, `canvasCount = 1`

### Stage C — Particle Globe Formation (`INITIALIZING -> GLOBE_FORMING -> GLOBE_ACTIVE`)
- **Source:** `src/components/river/river-loading-controller.ts:289-358`, `src/components/river/r3f/river-globe-geometry.ts:47-115`
- **Mechanism:**
  1. `BOOTSTRAP -> INITIALIZING` occurs immediately upon `signals.isHydrated`.
  2. `INITIALIZING -> GLOBE_FORMING` triggers when `signals.webglReady === true` (unless `scrollY >= 260px`, in which case it jumps straight to `RIVER_ACTIVE` so pre-scrolled entries never trap the user in a Globe intro).
  3. During `GLOBE_FORMING` (`formationDurationMs: 560ms`), `formationProgress` advances from `0.24` to `1.0`, `globeRotationRad` advances at `0.56 rad/s`, and `globePulseRad` at `2.0 rad/s`.
  4. During `GLOBE_ACTIVE` (`minGlobeHoldMs: 1050ms`, `maxReadyWaitMs: 2400ms`), `globeRotationRad` spins at `0.68 rad/s` and `globePulseRad` at `2.25 rad/s` while `probeDomCriticalReadiness()` confirms `isHydrated`, `domInteractive`, `heroMounted` (`#top` height > 0), `navMounted`, `stylesApplied` (`--nx-accent`), `webglReady`, and `firstFrameRendered`.
- **Observed Headed Chromium (`1440×900`):**
  - `t = 5488 ms`: `GLOBE_FORMING`, `overlay = "active"`
  - `t = 6818 ms`: `GLOBE_ACTIVE`, `overlay = null` (SVG bootstrap cleanly dismissed)

### Stage D — Globe-to-River Morph (`READY_TO_MORPH -> MORPHING_TO_RIVER`)
- **Source:** `src/components/river/river-loading-controller.ts:360-393`, `src/components/river/r3f/river-shaders.ts:378-406`
- **Mechanism:**
  1. Once `criticalReadySeen && minHoldMet` (or `maxReadyWaitMs: 2400ms` timeout, or `scrollY >= 260px`), state transitions `GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER`.
  2. `uMorphProgress` advances linearly from `0.0` to `1.0` over `1050ms` (`620ms` fast morph if `scrollY >= 260px`).
  3. **Same `THREE.Points` GPU Morph:** In `RIVER_VERTEX_SHADER`, each particle computes a staggered `localMorph = clamp((uMorphProgress - aGlobeSeed * 0.24) / 0.76, 0.0, 1.0)` with cubic smoothstep `morphEase` and a swirling streamline arc `flowSwirl` (`sin(PI * morphEase)`), interpolating `mix(globeWorld, worldPos, morphEase) + flowSwirl`.
  4. Simultaneously, `RiverCamera3D` (`river-camera-3d.tsx:66-81`) interpolates camera position from `gp.cameraZ` (`9.8` desktop) toward the scroll-driven River camera (`10.2 + smoothedSectionZ`).
- **Observed Headed Chromium (`1440×900`):**
  - `t = 7814 ms`: `MORPHING_TO_RIVER` (verified visually in `river-stage-morph.png` — swirling diagonal particle stream unwinding from the sphere).

### Stage E — River Activation (`RIVER_ACTIVE`)
- **Source:** `src/components/river/river-loading-controller.ts:388-392`, `src/components/river/river-provider.tsx:55-58`
- **Mechanism:**
  1. At `morphProgress >= 1.0`, `stepRiverLoadingState` transitions to `RIVER_ACTIVE`.
  2. `useRiverMotionController` fires `onIntroComplete()` once, setting module-scoped `spaIntroCompleted = true` so client-side SPA navigation between `/` and `/prompt-library` does not replay the Globe intro. (Hard browser refresh resets the module variable.)
  3. In `RIVER_VERTEX_SHADER`, `isRiverActive` (`uMorphProgress >= 0.999`) activates fast viewport culling (`inViewport < 0.5`), density filtering (`aKeep > keepThresh`), and footer fade (`footerFade <= 0.005`), skipping all Globe math.
- **Observed Headed Chromium (`1440×900`):**
  - `t = 9059 ms`: `RIVER_ACTIVE`, `canvasCount = 1`, `0` console/page/network errors.
