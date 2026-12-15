# NEXORA — Phase 3.3: R3F 3D Production Migration Report

## 1. Executive Summary

NEXORA's production River of Intelligence on `/` (`src/app/page.tsx`) has been migrated from the Phase 3.1 Canvas 2D renderer to a production **React Three Fiber (R3F v9.8.2) + Three.js (`0.182.0`) WebGL2 GPU particle architecture** while retaining the Canvas 2D engine and a static DOM backdrop as zero-flicker fallbacks.

- **Single Production Entry Point:** `RiverRenderer` (`src/components/river/river-renderer.tsx`) coordinates SSR-safe hydration, `prefers-reduced-motion` bypass, `?river=2d|3d` and `?riverQuality=low|medium|high` inspection controls, post-Hero `requestIdleCallback` dynamic loading of Three.js/R3F, and automatic Canvas 2D fallback on WebGL unavailability or context loss.
- **No Unrelated Changes:** Navigation, Hero copy and workspace simulation, Workflow cards, Adaptive Intelligence inspector, Academy, Playground, Pricing, and Footer DOM remain unchanged. Phase 3.1 compositor optimizations (removing multi-layer live `backdrop-filter` from cards and overlays) are preserved.
- **Deprecation Resolution:** Pinning `three@0.182.0` (`@types/three@0.182.0`) alongside `@react-three/fiber@^9.8.2` eliminated the `THREE.Clock` deprecation warning introduced by `three@0.183+` without modifying library internals.

---

## 2. Architecture Before & After

### Before (Phase 3.1 / Phase 3.2)
- Production `/` rendered `<RiverOfIntelligenceCanvas />` directly via 2D sprite stamps and CPU per-particle loops in `river-particle-engine.ts`.
- `/river-prototype` hosted a parallel copy of experimental R3F files (`src/components/river/r3f-prototype/river-{scene,particles,camera,prototype-config}.tsx`), duplicating particle spline logic and using a separate scroll listener and stateless radial wake shader.

### After (Phase 3.3 Unified Production Architecture)

| Layer | File | Responsibility |
| --- | --- | --- |
| **Provider & Quality** | `src/components/river/river-provider.tsx` | Shared quality preset (`low`/`medium`/`high`) & active backend state |
| **Entry Point & Deferral** | `src/components/river/river-renderer.tsx` | `next/dynamic` (`ssr: false`) post-LCP upgrade, `reduced-static` short-circuit, Canvas 2D fallback |
| **Static Backdrop** | `src/components/river/river-fallback.tsx` | Lightweight CSS radial glow backdrop for SSR, pre-upgrade paint, and `prefers-reduced-motion` |
| **Shared Motion Controller** | `src/components/river/river-motion-controller.ts` | Single imperative `motion/react` `useScroll`/`useVelocity`/`useSpring` loop, ResizeObserver landmarks, passive pointer tracking, visibility/focus handling, attention-aware state machine (`ACTIVE_SCROLL`, `READING_IDLE`, `EXTENDED_IDLE`, `TAB_HIDDEN`, `REDUCED_MOTION`, `SECTION_TRANSITION`) |
| **3D Section Profiles & Presets** | `src/components/river/river-section-config.ts` | Per-stage `zDepthSpan`, `cameraZOffset`, `cameraXBias`, `eddyStrength`, `horizonFlare`, and adaptive particle/DPR presets |
| **3D Canvas Host & Lifecycle** | `src/components/river/r3f/river-canvas-3d.tsx` | `isWebGLAvailable()`, `RiverWebGLErrorBoundary`, `webglcontextlost`/`webglcontextrestored` handling, `frameloop="always"` / `"demand"` scheduling |
| **Scene & Performance Monitor** | `src/components/river/r3f/river-scene-3d.tsx` | Imperative `stepFrame(dt)` invocation in `useFrame`, sustained slow-frame (`>40ms`) auto quality downgrade |
| **Perspective 3D Camera** | `src/components/river/r3f/river-camera-3d.tsx` | Reused `THREE.Vector3` refs, scroll depth pitch, smoothed per-section Z/X framing, subtle fine-pointer parallax |
| **GPU Particle Renderer** | `src/components/river/r3f/river-particles-3d.tsx` | Single `THREE.Points`, preallocated 5-layer `BufferGeometry`, `DataTexture` sync on DOM measurement changes |
| **GPU Resource Builders & LUT** | `src/components/river/r3f/river-gpu-resources.ts` | 128×4 `RGBAFormat`/`FloatType` `DataTexture` writer reusing `sampleRiverPoint` and `evaluateFieldProfile`, plus explicit disposal helper |
| **Custom GLSL Shaders** | `src/components/river/r3f/river-shaders.ts` | GPU spline lookup, 5-layer spread, Playground eddies, CTA horizontal horizon, 10-tap 3D wake distortion, depth attenuation, crisp Gaussian particle falloff |
| **Persistent 3D Pointer Wake** | `src/components/river/r3f/river-wake-3d.ts` | Preallocated `WAKE_TRAIL_SLOTS = 10` circular impulse buffer (`WAKE_LIFETIME_SEC = 1.15s`) with smooth decay |

### Files Modified, Created, and Removed

- **Modified:** `src/app/page.tsx`, `src/components/river/r3f-prototype/r3f-prototype.tsx`, `src/tests/river-engine.test.tsx`, `src/tests/river-spline.test.ts`, `e2e/landing.spec.ts`, `package.json`, `package-lock.json`
- **Created:**
  - `src/components/river/river-section-config.ts`
  - `src/components/river/river-motion-controller.ts`
  - `src/components/river/river-fallback.tsx`
  - `src/components/river/river-provider.tsx`
  - `src/components/river/river-renderer.tsx`
  - `src/components/river/r3f/river-wake-3d.ts`
  - `src/components/river/r3f/river-shaders.ts`
  - `src/components/river/r3f/river-gpu-resources.ts`
  - `src/components/river/r3f/river-camera-3d.tsx`
  - `src/components/river/r3f/river-particles-3d.tsx`
  - `src/components/river/r3f/river-scene-3d.tsx`
  - `src/components/river/r3f/river-canvas-3d.tsx`
  - `src/tests/river-r3f.test.tsx`
- **Removed (Duplicate Prototype Files Consolidated):**
  - `src/components/river/r3f-prototype/river-scene.tsx`
  - `src/components/river/r3f-prototype/river-particles.tsx`
  - `src/components/river/r3f-prototype/river-camera.tsx`
  - `src/components/river/r3f-prototype/river-prototype-config.ts`
  - `/river-prototype` now mounts production `<RiverCanvas3D />` directly inside `<RiverProvider>` for unified testing.
- **Preserved Fallback Modules (Intentionally Retained):**
  - `src/components/river/river-canvas.tsx`
  - `src/components/river/river-particle-engine.ts`
  - `src/components/river/river-particle-pool.ts`
  - `src/components/river/river-art-direction.ts`
  - `src/components/river/river-theme-atlas.ts`
  - `src/components/river/river-spline.ts`
  - `src/components/river/river-stage-config.ts`
  - `src/components/river/river-landmarks.ts`
  - `src/components/river/river-motion-state.ts`

---

## 3. Shader, LUT & Layer Hierarchy

### 128×4 GPU Spline LUT (`createRiverLutTexture` / `updateRiverLutTexture`)
DOM section positions measured by `measureRiverDomLandmarks` are sampled across `yNorm ∈ [0, 1]` into 4 `RGBA` float rows, keeping shader logic generic and synced directly to actual responsive layout heights:
- **Row 0:** Branch center X coordinates `(b0, b1, b2, b3)` aligned to live workflow cards on desktop and smoothly braided on tablet/mobile.
- **Row 1:** `(opacity * glow * themeBoost, flowWidth, densityMultiplier, pointerInfluence)`.
- **Row 2:** Smooth section stage weights `(distW, appW, expW, contW)`.
- **Row 3:** `(horizonT, footerFade, zDepthSpan, stageCode)`.

### 5-Layer 3D Particle Architecture
| Layer | ID | Approximate Share | Size Range (world scale factor) | Depth Role |
| --- | --- | --- | --- | --- |
| **Core Current** | `0` | ~56% | `4.4 – 7.0` | Tight 2-strand luminous backbone reading clearly across viewport scales |
| **Secondary Strands** | `1` | ~22% | `5.0 – 10.8` | 4 braided currents weaving organically around the trunk (`worldZ = (zWave * 0.65 - 0.18) * zSpan`) |
| **Foreground Parallax** | `2` | ~9% | `7.5 – 13.0` | Soft bokeh depth layer closer to camera (`+0.52..+1.0 * zSpan`), gated off on `low` preset |
| **Accent Sparks** | `3` | ~8% | `8.2 – 12.6` | Subtle high-luminance highlights with slow phase-offset breath |
| **Atmospheric Mist** | `4` | ~5% | `44 – 72` | Receded low-alpha (`8–14%` vertex alpha) volumetric atmosphere (`-0.55 * zSpan`) |

Offscreen particles outside `[uViewTopNorm - 0.07, uViewTopNorm + uViewSpanNorm + 0.07]` are culled inside the vertex shader by moving `gl_Position` outside clip space (`vec4(2.0, 2.0, 2.0, 1.0)`) and zeroing `gl_PointSize`, avoiding fragment shader overdraw for non-visible sections.

---

## 4. Camera Architecture & Pointer Wake Trade-offs

### Section-Aware Perspective Camera (`RiverCamera3D`)
- Perspective projection (`fov: 42`, base `position: [0, 0, 10.2]`) applies exponential frame-rate-independent smoothing (`1 - Math.exp(-safeDt * 3.2)`) between section Z/X biases (`hero: z 0 / x -0.14`, `convergence: z -0.25`, `clarity: z +0.35`, `continuation: z +0.20`), scroll vertical pitch (`±0.675` desktop, `±0.325` mobile), and subtle fine-pointer parallax (`±0.18` X, `±0.12` Y).
- All vectors live in `useRef<THREE.Vector3>` with zero per-frame allocations.

### Pointer Wake Trade-off: Ring Buffer Uniforms vs GPU Ping-Pong FBO
To match the Canvas 2D engine's persistent spatial wake memory while preserving zero extra render passes on mobile/integrated GPUs:
- **Chosen Design:** `createWakeTrailState()` maintains a 10-slot preallocated `THREE.Vector4[]` circular trail (`x, y, strength, weight` and `vx, vy, speed, ageSec`) sampled in a bounded 10-tap shader loop (`WAKE_LIFETIME_SEC = 1.15s`, displacement capped at `0.32` world units, fine pointer only).
- **Why not GPU Ping-Pong Render Targets:** Ping-pong `HalfFloatType` simulation FBOs require full-screen quad render passes every frame plus extension fallback logic, inflating draw/state overhead with negligible visual gain over 10 tapered radial + swirl impulses anchored to the moving pointer trajectory.

---

## 5. Adaptive Quality & Lifecycle

| Preset | Desktop Particles | Tablet Particles | Mobile Particles | Max DPR | Foreground Layer |
| --- | --- | --- | --- | --- | --- |
| `low` | `3,200` | `2,600` | `2,100` | `1.0` | Disabled |
| `medium` | `5,400` | `3,400` | `2,600` | `1.25` | Enabled |
| `high` | `7,600` | `4,200` | `3,000` | `1.5` | Enabled |

- Devices with `hardwareConcurrency <= 4` step down preset budget cleanly in `resolveParticleCountForPreset`.
- Sustained slow frames (`delta > 40ms` across 18 frames inside `RiverScene3D`) automatically trigger `onPerformanceDecline` to step down `high -> medium -> low`.
- When `document.hidden === true`, the user scrolls past the footer (`isBelowFooter`), or `prefersReducedMotion` is active, `<Canvas>` switches to `frameloop="demand"`.
- Unmounting disposes `BufferGeometry`, `ShaderMaterial`, `DataTexture`, WebGL context listeners, `ResizeObserver`, `MutationObserver`, pointer listeners, and Motion subscriptions cleanly.

---

## 6. Verification & Acceptance Status

- `npm run lint`: Passed (0 errors, 0 warnings)
- `npm run typecheck`: Passed (0 errors)
- `npm test`: Passed (`5/5` test files, `41/41` Vitest tests)
- `npm run build`: Passed cleanly (`next build` Next.js `16.5.1` Turbopack)
- `npm run test:e2e`: Passed (`14/14` Playwright E2E tests including Hero/HowItWorks/Devices DOM fidelity, radial theme toggle, Search dialog, mobile drawer, 7 viewports with `0px` horizontal overflow, reduced-motion static mode, `r3f-webgl` upgrade, `?river=2d` parity, and simulated `webgl` unavailable fallback).
- Remaining known limitation documented in the Browser Compatibility & Performance reports: Playwright `webkit` and `firefox` binaries were not installed in `~/Library/Caches/ms-playwright`, so direct automated verification ran on Headed Google Chrome (Metal AMD Radeon Pro 5300M) and Headless Chromium; `mobileScroll` in Headed Chrome emulation showed higher frame intervals (`27.22ms` avg / `p50=17.3ms`) than desktop (`16.67ms`).
