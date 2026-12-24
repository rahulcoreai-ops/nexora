# NEXORA — River of Intelligence & Particle Globe: Deep Technical Audit

**Audit Type:** Read-Only Evidence-Based Architecture & Runtime Investigation  
**Production Target:** `src/app/page.tsx` & `src/app/prompt-library/page.tsx`  
**Verified Stack:** Next.js `16.5.1`, React `19.3.1`, Three.js, `@react-three/fiber`, `motion/react`

---

## 1. Production Dependency Map & Ownership

| Responsibility | Owner Module | Exact Symbol / Function | Lines | Verification |
|---|---|---|---|---|
| Session Context & SPA Flag | `src/components/river/river-provider.tsx` | `RiverProvider`, `spaIntroCompleted`, `markIntroCompleted` | L18–L79 | Verified implementation |
| Entry Host & SSR Bootstrap | `src/components/river/river-renderer.tsx` | `RiverRenderer` | L64–L226 | Verified implementation |
| SSR SVG Globe & Reduced Motion | `src/components/river/river-fallback.tsx` | `RiverStaticFallback`, `projectGlobeDots` | L15–L217 | Verified implementation |
| R3F WebGL Host & Error Boundary | `src/components/river/r3f/river-canvas-3d.tsx` | `RiverCanvas3D`, `RiverWebGLErrorBoundary`, `isWebGLAvailable` | L24–L249 | Verified implementation |
| Frame Loop & Quality Step-Down | `src/components/river/r3f/river-scene-3d.tsx` | `RiverScene3D` (`useFrame`) | L27–L88 | Verified implementation |
| 3D Camera & Parallax | `src/components/river/r3f/river-camera-3d.tsx` | `RiverCamera3D` | L16–L92 | Verified implementation |
| Single `THREE.Points` GPU Renderer | `src/components/river/r3f/river-particles-3d.tsx` | `RiverParticles3D` | L63–L295 | Verified implementation |
| Globe Geometry Generator | `src/components/river/r3f/river-globe-geometry.ts` | `computeGlobePoint`, `populateGlobeAttributes`, `RIVER_GLOBE_TIER_PROFILES` | L13–L133 | Verified implementation |
| GPU Buffers & 128×4 LUT | `src/components/river/r3f/river-gpu-resources.ts` | `createRiverParticleGeometry`, `createRiverLutTexture`, `updateRiverLutTexture`, `RIVER_3D_THEME_PALETTES` | L25–L294 | Verified implementation |
| GLSL Shaders & Uniform Contract | `src/components/river/r3f/river-shaders.ts` | `RIVER_VERTEX_SHADER`, `RIVER_FRAGMENT_SHADER`, `createRiverShaderUniforms`, `ensureRiverShaderUniforms` | L7–L678 | Verified implementation |
| Persistent 10-Tap Pointer Wake | `src/components/river/r3f/river-wake-3d.ts` | `createWakeTrailState`, `stepWakeTrail`, `WAKE_TRAIL_SLOTS` | L3–L103 | Verified implementation |
| Scroll / Pointer / Theme / Resize Controller | `src/components/river/river-motion-controller.ts` | `useRiverMotionController`, `readActiveThemeMode` | L73–L550 | Verified implementation |
| Globe → River Lifecycle FSM | `src/components/river/river-loading-controller.ts` | `createRiverLoadingState`, `stepRiverLoadingState`, `probeDomCriticalReadiness` | L149–L398 | Verified implementation |
| Attention-Aware Motion FSM | `src/components/river/river-motion-state.ts` | `createRiverMotionState`, `stepRiverMotionState` | L53–L168 | Verified implementation |
| DOM Landmark Measurement | `src/components/river/river-landmarks.ts` | `measureRiverDomLandmarks` | L39–L115 | Verified implementation |
| Spline & Stage Anchors | `src/components/river/river-spline.ts`, `src/components/river/river-stage-config.ts` | `evaluateTrunkCenterX`, `sampleRiverPoint`, `RIVER_STAGE_CONFIGS` | L1–L464, L1–L203 | Verified implementation |
| 3D Depth & Quality Presets | `src/components/river/river-section-config.ts` | `RIVER_SECTION_3D_PROFILES`, `RIVER_3D_QUALITY_PRESETS`, `resolveParticleCountForPreset` | L20–L151 | Verified implementation |
| Legacy Canvas 2D Fallback | `src/components/river/river-canvas.tsx`, `river-particle-engine.ts`, `river-particle-pool.ts`, `river-pointer-field.ts`, `river-theme-atlas.ts`, `river-art-direction.ts` | `RiverOfIntelligenceCanvas`, `RiverParticleEngine` | L71–L444 (`river-canvas.tsx`) | Verified implementation (activated only on `?river=2d` or WebGL failure) |
| Isolated Prototype (Non-Production) | `src/components/river/r3f-prototype/*`, `src/app/river-prototype/page.tsx` | `R3FRiverPrototype` | — | Verified non-production |

---

## 2. Production Rendering Path vs. Fallback vs. Prototype

1. **Primary Production Path (`r3f-webgl`)**:
   - `HomePage` (`src/app/page.tsx:17-34`) and `PromptLibraryPage` (`src/app/prompt-library/page.tsx:16-25`) wrap content in `<RiverProvider>` and mount `<RiverRenderer />` once at the page root (`fixed inset-0 z-0 pointer-events-none`).
   - On SSR and initial hydration frame (`!mounted`), `RiverRenderer` renders `<RiverStaticFallback variant="globe-bootstrap" />` — a pure SVG 3D-projected dot sphere with CSS breathing (`nx-globe-bootstrap-layer`, `src/app/globals.css:512-514`).
   - After Hero initial paint (`requestIdleCallback(..., { timeout: 140 })` or `setTimeout(32)`), `RiverRenderer` dynamically imports `@/components/river/r3f/river-canvas-3d`.
   - `RiverCanvas3D` mounts one `<Canvas>` hosting `<RiverScene3D>`, `<RiverCamera3D>`, and `<RiverParticles3D>` (a single `<points frustumCulled={false}>` mesh).
   - Only after `RiverParticles3D` confirms WebGL context health, viewport resize (`>= 70%` of viewport), LUT upload, and `>= 2` drawn frames (`onFirstVisibleFrame`) does `RiverRenderer` fade out (`320ms`) and unmount the SVG bootstrap overlay.
2. **Reduced-Motion Path (`reduced-static`)**:
   - When `prefers-reduced-motion: reduce` is active (and `?river=3d` is not forced), `RiverRenderer` (`src/components/river/river-renderer.tsx:174-184`) skips downloading Three.js/R3F entirely and renders `<RiverStaticFallback variant="river-static" />` (static SVG dashed curves, `0` `<canvas>` elements).
3. **Canvas 2D Fallback Path (`?river=2d` or WebGL Failure)**:
   - Triggered by `?river=2d`, `!isWebGLAvailable()`, `RiverWebGLErrorBoundary`, or `webglcontextlost`. Renders `<RiverOfIntelligenceCanvas />` (`src/components/river/river-canvas.tsx`) with CPU-stepped `RiverParticlePool` and `RiverParticleEngine`.
4. **Unused / Isolated Prototype**:
   - `src/app/river-prototype/page.tsx` and `src/components/river/r3f-prototype/*` are isolated from production landing routes.

---

## 3. Shared Particle Pool & Geometry Architecture

- **Single `THREE.Points` Object**: Both the Particle Globe and the River of Intelligence are rendered by the **same** `<points ref={pointsRef} frustumCulled={false} />` (`src/components/river/r3f/river-particles-3d.tsx:293`). No second particle system or second canvas is created.
- **CPU Geometry Allocation (StrictMode-Safe)**: `createRiverParticleGeometry(count)` (`river-gpu-resources.ts:46-148`) allocates 13 `Float32Array` attributes (`position` as unit-sphere xyz, `aYNorm`, `aSlot`, `aLayer`, `aStrand`, `aCross`, `aPhase`, `aSize`, `aAlpha`, `aSpeed`, `aKeep`, `aZSeed`, `aGlobeSeed`) inside a `useEffect` keyed on `[count]`, and disposes on unmount.
- **5-Layer Particle Hierarchy (`river-gpu-resources.ts:79-127`)**:
  - `0 = Core Current` (~56%): `aSize` `4.4–7.0`, `aAlpha` `0.74–1.00`, `aSpeed` `0.88–1.16`
  - `1 = Secondary Strands` (~22%, `i % 4 === 1`): `aSize` `5.0–10.8`, `aAlpha` `0.26–0.52`, `aSpeed` `0.68–0.96`
  - `2 = Foreground Parallax` (~9%, `i % 11 === 2`): `aSize` `7.5–13.0`, `aAlpha` `0.22–0.44`, `aSpeed` `1.02–1.36`
  - `3 = Accent Sparks` (~8%, `i % 13 === 4`): `aSize` `8.2–12.6`, `aAlpha` `0.82–1.00`, `aSpeed` `0.94–1.24`
  - `4 = Atmospheric Mist` (~5%, `i % 20 === 0`): `aSize` `44–72`, `aAlpha` `0.08–0.14`, `aSpeed` `0.58–0.78`
- **GPU Spline & Section LUT (`128 × 4` `FloatType` `DataTexture`)**:
  - Rebuilt only when `snap.measurementsVersion` changes (initial mount, `ResizeObserver`, `window.resize`, or `MutationObserver` on `data-theme`).

---

## 4. Key Audit Findings & Weaknesses Identified

1. **Globe-Stage Pointer Wake Gating (`river-particles-3d.tsx:218`)**: `stepWakeTrail` only runs when `snap.morphProgress >= 0.35`. During pure Globe stages (`GLOBE_FORMING`, `GLOBE_ACTIVE`), pointer movement tilts/rotates the Globe (`uPointerNdc`) and boosts brightness (`uPointerWake * 0.16`), but does not produce localized particle-parting wake trails on the sphere.
2. **Mobile DPR Cap (`river-canvas-3d.tsx:177`)**: `maxDpr` is locked to `1` on `tier === "mobile"`, trading HiDPI point crispness for GPU fill-rate margin.
3. **2D Fallback Engine Attribute Parity (`river-canvas.tsx`)**: Under `?river=2d`, `RiverOfIntelligenceCanvas` mounts 1 `<canvas>`, but `data-river-engine` was `null` in our browser probe (unlike `RiverCanvas3D`'s `"r3f-webgl"`).
4. **Slow Network Morph Duration**: In headed Chromium, `BOOTSTRAP -> RIVER_ACTIVE` completed in `9059ms` wall-clock time (`RIVER_ACTIVE` arrived at `~9.1s`). Under Slow 3G + parallel worker load in Playwright, morph completion can approach `15s`.
