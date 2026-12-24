# Phase 1 — Existing Architecture Audit

## 1. Authoritative Production Rendering Architecture

```mermaid
flowchart TD
    Home["HomePage / PromptLibraryPage"] --> RP["RiverProvider (river-provider.tsx)"]
    RP --> RR["RiverRenderer (river-renderer.tsx)"]
    RR -- "!mounted (SSR)" --> SVG["RiverStaticFallback: ssr-globe-bootstrap (0 canvases)"]
    RR -- "prefers-reduced-motion" --> RM["RiverStaticFallback: river-static (0 canvases)"]
    RR -- "?river=2d or WebGL error/loss" --> C2D["RiverOfIntelligenceCanvas (Canvas 2D fallback, 1 canvas)"]
    RR -- "post-Hero idle dynamic import" --> R3F["RiverCanvas3D (1 persistent WebGL Canvas)"]
    R3F --> SC["RiverScene3D (useFrame + slow-frame step-down)"]
    SC --> CAM["RiverCamera3D (section depth + pointer parallax)"]
    SC --> PTS["RiverParticles3D (single THREE.Points, frustumCulled=false)"]
```

### Verified Module Ownership
- **Session & SPA State:** `RiverProvider` (`src/components/river/river-provider.tsx:18-79`) holds `spaIntroCompleted` at module scope so hard refresh replays the Globe while client-side SPA navigation skips replay.
- **Bootstrap & Dynamic Deferral:** `RiverRenderer` (`src/components/river/river-renderer.tsx:64-226`) renders `RiverStaticFallback` immediately, defers `import("@/components/river/r3f/river-canvas-3d")` via `requestIdleCallback(..., { timeout: 140 })`, and fades out the SVG overlay (`320ms`) only after `onFirstVisibleFrame`.
- **Imperative Controller:** `useRiverMotionController` (`src/components/river/river-motion-controller.ts:73-550`) subscribes to Motion `useScroll`, `useVelocity`, `useSpring`, `ResizeObserver`, `MutationObserver` (`data-theme`), `visibilitychange`, `RIVER_PULSE_EVENT`, and fine-pointer events with zero per-frame React `setState`.
- **GPU Resources:** `createRiverParticleGeometry` (`src/components/river/r3f/river-gpu-resources.ts:46-148`) allocates 13 `Float32Array` attributes (`position` as unit-sphere xyz + 12 river/seed attributes); `updateRiverLutTexture` (`L194-L285`) writes a `128×4` `FloatType` `DataTexture` from `measureRiverDomLandmarks()`.

---

## 2. Particle Layer Composition

```mermaid
pie title Particle Layer Allocation (createRiverParticleGeometry)
    "0: Core Current (~56%)" : 56
    "1: Secondary Strands (~22%)" : 22
    "2: Foreground Parallax (~9%)" : 9
    "3: Accent Sparks (~8%)" : 8
    "4: Atmospheric Mist (~5%)" : 5
```

---

## 3. Single-Canvas & Isolation Verification

- **Landing Page Canvas Count:** `1` (`r3f-webgl`) during active rendering; `0` during SSR/bootstrap and `reduced-static`.
- **Chatbot Coexistence:** Opening `NEXORA Assistant` keeps `canvasCount = 1` (`river-audit.mjs`).
- **Theme Switching:** `MutationObserver` updates `themeMode`; `<Canvas>` is never remounted (`canvasCountBefore = 1`, `light = 1`, `after = 1`).
- **Prototype Isolation:** `src/app/river-prototype/page.tsx` and `src/components/river/r3f-prototype/r3f-prototype.tsx` are isolated from `/` and `/prompt-library`.

---

## 4. Discrepancies Found vs. Historical Reports

- **Outdated Report:** `docs/nexora/PHASE_3_2_R3F_PROTOTYPE_REPORT.md` states `src/components/river/r3f-prototype/` contains `river-particles.tsx`, `river-camera.tsx`, `river-scene.tsx`, and `river-prototype-config.ts` with `1,800 / 4,200 / 8,000` particles. **Current Source:** Only `r3f-prototype.tsx` exists in `src/components/river/r3f-prototype/`, and it directly wraps production `RiverCanvas3D`.
- **2D Fallback Telemetry:** `PHASE_3_5` / `PHASE_3_6` assumed consistent `data-river-engine` telemetry, but `RiverOfIntelligenceCanvas` (`river-canvas.tsx`) currently returns `data-river-engine: null` under `?river=2d` and `webglcontextlost` (`phase1-metrics.json`).
