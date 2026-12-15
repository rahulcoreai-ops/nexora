# NEXORA — Phase 3.4A: Repository Architecture Audit

## 1. Existing Production Stack & Module Inventory

Inspection of the current repository confirms the Phase 3.3 R3F 3D River of Intelligence is live on `/` (`src/app/page.tsx`) with Canvas 2D and static SVG fallbacks intact:

- **Entry & Context:**
  - `src/app/page.tsx` wraps the entire marketing layout (`NavigationMenu`, 9 `<main className="relative z-10">` sections, `SiteFooter`) in `<RiverProvider>` and mounts `<RiverRenderer />` at `z-0`.
  - `src/components/river/river-provider.tsx` stores shared `backend` (`"r3f-3d" | "canvas-2d-fallback" | "reduced-static"`) and `quality` (`"low" | "medium" | "high"`).
  - `src/components/river/river-renderer.tsx` mounts `<RiverStaticFallback />` on SSR/initial paint, skips Three.js download entirely under `(prefers-reduced-motion: reduce)` or `?river=2d`, schedules `next/dynamic(..., { ssr: false, loading })` inside `requestIdleCallback(..., { timeout: 140 })`, and falls back to `<RiverOfIntelligenceCanvas />` (Canvas 2D) on WebGL unavailability or context loss.
- **Shared Motion, Landmarks & Stage Config:**
  - `src/components/river/river-motion-controller.ts` owns a single imperative `motion/react` `useScroll` / `useVelocity` / `useSpring` pipeline, `ResizeObserver` on `document.documentElement`, `MutationObserver` on `data-theme`, passive `pointermove`/`pointerleave`, `document.visibilitychange`, custom `RIVER_PULSE_EVENT`, and `stepFrame(nowMs, deltaSec)` writing zero-allocation telemetry to `stateRef`.
  - `src/components/river/river-motion-state.ts` manages the 6 attention-aware states (`ACTIVE_SCROLL`, `READING_IDLE`, `EXTENDED_IDLE`, `TAB_HIDDEN`, `REDUCED_MOTION`, `SECTION_TRANSITION`).
  - `src/components/river/river-stage-config.ts`, `river-section-config.ts`, `river-spline.ts`, and `river-landmarks.ts` map DOM `[data-river-stage]` sections into normalized spline coordinates, Z-depth spans, camera framing offsets, and preset particle budgets.
- **R3F 3D GPU Pipeline (`src/components/river/r3f/`):**
  - `river-canvas-3d.tsx`: hosts `<Canvas dpr={[1, maxDpr]}>`, `RiverWebGLErrorBoundary`, `isWebGLAvailable()`, `webglcontextlost`/`webglcontextrestored`, and `frameloop="always" | "demand"`.
  - `river-scene-3d.tsx`: steps controller metrics inside `useFrame`, checks sustained `delta > 0.032` over 40 active frames to downgrade quality, renders `<RiverCamera3D />` and `<RiverParticles3D />`.
  - `river-camera-3d.tsx`: maintains reusable `THREE.Vector3` refs (`targetPos`, `lookTarget`) interpolating section Z/X biases, scroll pitch, and subtle pointer parallax.
  - `river-particles-3d.tsx`, `river-gpu-resources.ts`, `river-shaders.ts`, `river-wake-3d.ts`: single `THREE.Points` draw call reading a `128×4` `FloatType` `DataTexture` LUT, 5 depth layers (`Core ~56%`, `Secondary ~22%`, `Foreground ~9%`, `AccentSpark ~8%`, `AtmosphericMist ~5%`), offscreen culling, and a 10-slot circular wake impulse buffer.

---

## 2. Structural Findings for Phase 3.4 Integration

### A. Single Shared Particle Buffer Opportunity (Zero Extra Renderer)
Look at `createRiverParticleGeometry(count)` in `src/components/river/r3f/river-gpu-resources.ts`:
- It currently allocates `12` vertex attributes: `position` (`vec3`, unused `[0, 0, 0]`) + `11` scalar attributes (`aYNorm`, `aSlot`, `aLayer`, `aStrand`, `aCross`, `aPhase`, `aSize`, `aAlpha`, `aSpeed`, `aKeep`, `aZSeed`).
- WebGL2/WebGL1 minimum guaranteed `MAX_VERTEX_ATTRIBS` is `16`. By repurposing the currently unused `position` (`vec3`) attribute for the particle's **Globe source coordinates `(gx, gy, gz)`** and adding only one `float` attribute (`aGlobeSeed` for formation timing / morph stagger / organic radial variation), total vertex attributes remain **`13` (safely `<= 16` across all desktop & mobile GPUs)** with **zero duplicate particle arrays, zero second `<Canvas>`, and a single `THREE.Points` draw call**.

### B. Full-Page Particle Funneling During Globe -> River Morph
In steady-state River mode (`uMorphProgress === 1.0`), only particles whose wrapped `aYNorm` falls within `[uViewTopNorm - 0.07, uViewTopNorm + uViewSpanNorm + 0.07]` render in the viewport (~12% of total document particles); all other vertices are culled in the vertex shader.
During Globe stages (`0 <= uMorphProgress < 1`), **all active Globe particles occupy 3D space inside the initial viewport** to form a rich multi-layered sphere (`~2,100–3,000` mobile, `~3,200–7,600` desktop). Therefore, as `uMorphProgress` sweeps `0 -> 1`:
- Particles whose River `aYNorm` falls inside `[uViewTopNorm - 0.07, uViewTopNorm + uViewSpanNorm + 0.07]` must morph smoothly along curved helical flow streamlines directly into their exact Hero/viewport River spline coordinates (`worldX, worldY, worldZ`).
- Particles whose River `aYNorm` sits downstream of the viewport must stretch downward smoothly out the bottom of the Hero River current and dissolve naturally as they exit view (`morphProgress -> 1`), avoiding both mid-screen disappearance and abrupt pop-in at `morphProgress = 1.0`.

### C. Readiness Lifecycle vs Post-LCP Deferral
`RiverRenderer` currently waits for browser idle (`requestIdleCallback`, `140ms` timeout) before loading `LazyRiverCanvas3D` (`239.4 KB` gzipped Three/R3F chunk) so Hero LCP (`~560ms`) stays unblocked. Integrating the Phase 3.4 loading state machine (`river-loading-controller.ts`) inside this pipeline guarantees:
- **Zero LCP regression:** Initial SSR/first paint displays HTML Hero + `<RiverStaticFallback />` immediately.
- **No loading trap or scroll lock:** Once WebGL renders its first valid frame (`GLOBE_FORMING`), critical DOM readiness checks (`document.readyState !== "loading"`, Hero `#top` bounding rect `> 0`, primary `nav` mounted, stylesheet rules applied, `<= minimumGlobeShowcaseMs`) trigger `READY_TO_MORPH` -> `MORPHING_TO_RIVER` -> `RIVER_ACTIVE` smoothly, whether or not background/below-fold elements or external resources finish later.
- **Hash/Scrolled Entry & Internal Re-mounts:** If the user lands pre-scrolled below the Hero (`scrollY > viewHeight * 0.45`) or switches internally after completing the intro in `RiverProvider`, the controller advances cleanly to `RIVER_ACTIVE` (`uMorphProgress = 1`) without trapping or replaying unnecessarily.

### D. Mobile Performance Headroom Check (Phase 3.3 Baseline)
Phase 3.3 measured R3F mobile emulation (`390×844`, `DPR=2` forced `1.0`) at `20.34ms` idle and `27.22ms` synthetic scroll (`2,100` particles on `low`). To ensure the Globe stages and transition do **not** degrade mobile smoothness:
1. Keep mobile Globe particle density active/crisp while reducing mobile `AtmosphericMist` quad radius (`aSize` / mobile DPR scale cap) to eliminate full-screen fragment overdraw during formation and morph.
2. Fast-exit GPU Globe trig/rotation math inside the vertex shader when `uMorphProgress >= 0.999` (`RIVER_ACTIVE`), guaranteeing zero persistent overhead once transformed into the River.
3. Keep all timing/morph state in refs stepped cleanly alongside `stepFrame(nowMs, deltaSec)` with zero React per-frame re-renders.
