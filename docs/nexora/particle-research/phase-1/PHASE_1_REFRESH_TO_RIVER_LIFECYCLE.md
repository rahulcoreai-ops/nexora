# Phase 1 — Refresh-to-Globe-to-River Lifecycle Audit

## 1. Chronological Lifecycle Diagram

```mermaid
sequenceDiagram
    participant Browser
    participant RiverRenderer
    participant RiverCanvas3D
    participant LoadingFSM as stepRiverLoadingState
    participant GPU as RiverParticles3D (THREE.Points)

    Browser->>RiverRenderer: SSR / Initial Paint (mounted=false)
    RiverRenderer-->>Browser: SVG Globe Bootstrap (0 canvases)
    Browser->>RiverRenderer: Hydration (mounted=true)
    RiverRenderer->>RiverCanvas3D: requestIdleCallback(140ms) dynamic import
    RiverCanvas3D->>GPU: Create WebGL Context + ShaderMaterial + 128x4 LUT + BufferGeometry
    GPU-->>LoadingFSM: markWebglReady(true) + >=2 visible frames
    GPU-->>RiverRenderer: onFirstVisibleFrame() -> 320ms SVG fadeout
    LoadingFSM->>GPU: GLOBE_FORMING (560ms) -> GLOBE_ACTIVE (1050ms min)
    LoadingFSM->>GPU: READY_TO_MORPH -> MORPHING_TO_RIVER (1050ms / 620ms fast)
    LoadingFSM->>GPU: RIVER_ACTIVE (spaIntroCompleted = true)
```

---

## 2. Stage-by-Stage Source & Instrumentation Table (`1440×900` Normal Network)

| Stage | Trigger / Function | File & Lines | Measured Wall Time | Canvas Count | Overlay |
|---|---|---|---|---|---|
| 1. SSR & Initial Paint | `RiverRenderer` (`!mounted`) -> `RiverStaticFallback` | `river-renderer.tsx:160-171`, `river-fallback.tsx:91-216` | `0–293 ms` (`FCP: 872 ms`) | `0` | N/A (SVG is root) |
| 2. Hydration & Dynamic Import | `requestIdleCallback(loadThreeEngine, { timeout: 140 })` | `river-renderer.tsx:96-131` | `163–813 ms` | `0 -> 1` | `active` |
| 3. WebGL Init + Shaders + LUT | `RiverCanvas3D` `onCreated` + `RiverParticles3D` `useEffect` | `river-canvas-3d.tsx:195-217`, `river-particles-3d.tsx:86-180` | `813–3226 ms` (includes `1686 ms` JS/WebGL compile long task) | `1` | `active` |
| 4. First Verified Frames & Fade | `visibleFramesRef >= 2` -> `onFirstVisibleFrame()` | `river-particles-3d.tsx:277-289`, `river-renderer.tsx:140-149` | `3280 ms` (`fading`) -> `3604 ms` (`null`) | `1` | `fading` -> `null` |
| 5. Globe Forming | `stepRiverLoadingState` (`formationDurationMs: 560`) | `river-loading-controller.ts:319-337` | `3226–3824 ms` | `1` | `null` |
| 6. Globe Active | `stepRiverLoadingState` (`minGlobeHoldMs: 1050`) | `river-loading-controller.ts:339-358` | `3824–4859 ms` | `1` | `null` |
| 7. Morphing to River | `READY_TO_MORPH -> MORPHING_TO_RIVER` (`1050 ms`) | `river-loading-controller.ts:360-393` | `4859–5952 ms` | `1` | `null` |
| 8. River Active | `morphProgress >= 1` -> `markIntroCompleted()` | `river-motion-controller.ts:471-474` | `5952 ms` | `1` | `null` |

---

## 3. Root Cause of Multi-Second WebGL Delay

Instrumenting `PerformanceObserver('longtask')` and `PerformanceResourceTiming` in headed Chromium (`phase1-deep-audit.mjs`) separated the delay into:
1. **Dynamic Chunk Load & JS Parse/Eval:** `18` script chunks loaded; two long tasks (`437 ms` at `1004 ms` and `1686 ms` at `1516 ms`) occur while parsing Three.js + `@react-three/fiber` and executing `createRiverParticleGeometry(6400)` + `ShaderMaterial` GLSL compilation + `128×4` LUT build.
2. **Intentional Animation Hold:** `formationDurationMs (560 ms)` + `minGlobeHoldMs (1050 ms)` + `morphDurationMs (1050 ms)` = `2,660 ms` of intentional choreography after WebGL readiness.
3. **Network Amplification (Slow 3G):** Downloading the deferred Three.js/R3F chunks at `400 Kbps` delayed `INITIALIZING` until `10,530 ms` and `RIVER_ACTIVE` until `15,327 ms`.
