# Phase 1 — Particle Technique Analysis

## 1. GPU Data Flow & Interaction Diagram

```mermaid
flowchart LR
    Scroll["Motion useScroll / useVelocity / useSpring"] --> Ctrl["useRiverMotionController.stepFrame()"]
    Ptr["PointerEvent (mouse / pen)"] --> Ctrl
    Ctrl --> Loading["stepRiverLoadingState()"]
    Ctrl --> Motion["stepRiverMotionState()"]
    Ctrl --> Wake["stepWakeTrail() (10-tap ring buffer, morph >= 0.35)"]
    Loading --> Uniforms["ensureRiverShaderUniforms()"]
    Motion --> Uniforms
    Wake --> Uniforms
    LUT["128x4 FloatType DataTexture"] --> Uniforms
    Uniforms --> VS["RIVER_VERTEX_SHADER"]
    VS --> FS["RIVER_FRAGMENT_SHADER"]
```

---

## 2. Five-Technique Technical Evaluation

### A. Particle Network / Neural Network
- **Current Status:** **Not implemented.** `RiverParticles3D` renders only `THREE.Points` (no `THREE.LineSegments` or neighbor-link shader).
- **Feasibility:** Naive `O(N²)` CPU neighbor pairing for `6,400` points (`~20.48M` checks/frame) would destroy 60 FPS. If needed in Phase 2, limit connections to a **cursor-local radius** (`<= 48` points around pointer) or a fixed spatial hash grid on a small subset (`<= 120` Spark/Core nodes).

### B. Flow Field / Nano Particle River
- **Current Status:** Implemented in `RIVER_VERTEX_SHADER` (`river-shaders.ts:220-265`) via `sampleLutRow(0..3, evalYNorm)` + dual sine/cosine strand waves (`waveA = sin(evalYNorm * 46.0 - uTime * 0.95 + strandPhi)`, `waveB = cos(evalYNorm * 22.0 + uTime * 0.52 - strandPhi * 1.25)`).
- **Assessment:** Continuous across all 7 sections without particle resets, but in wide mid-sections (`Playground` / `AI Workspace`), `waveA`/`waveB` lateral amplitude is modest so strands can read slightly vertical (`p1-playground.png`). Adding subtle 2D simplex/curl-style phase modulation in GLSL would make streamlines feel more organic without changing the `128×4` LUT contract.

### C. Floating Dust / Atmospheric Particles
- **Current Status:** Implemented as Layer `2` (`Foreground`, ~9%, `aSize 7.5–13.0`) and Layer `4` (`Atmospheric Mist`, ~5%, `aSize 44–72`, `aAlpha 0.08–0.14`, capped at `44 * uDpr` desktop / `24 * uDpr` mobile).
- **Assessment:** `Mist` adds soft volumetric glow in Dark mode (`0.36` radial alpha) and stays restrained in Light mode (`0.24`). Overdraw is bounded by the 5% (`~320` particles) allocation and early fragment `discard` (`vAlpha < 0.014` or `r > 1.0`).

### D. Interactive Particle Swarm (Globe & River)
- **Current Status:**
  - **River (`morphProgress >= 0.35`):** `stepWakeTrail` (`river-wake-3d.ts:39-103`) maintains a zero-allocation 10-tap ring buffer (`WAKE_TRAIL_SLOTS = 10`, `WAKE_LIFETIME_SEC = 1.15s`), parting and swirling particles (`radius = 1.95`, clamped `<= 0.48` XY, `±0.34` Z).
  - **Pure Globe (`uMorphProgress <= 0.001`):** `stepWakeTrail` is skipped (`river-particles-3d.tsx:218`). Pointer only tilts/spins the sphere (`uPointerNdc.x * 0.24`, `uPointerNdc.y * 0.11`) and boosts global luminance (`uPointerWake * 0.16`).
- **Gap:** Pure Globe lacks localized cursor repulsion/swirl.

### E. Shader-Based Particle Rendering
- **Current Status:** Production-grade (`river-shaders.ts:1-678`), with `ensureRiverShaderUniforms()` protecting every uniform slot, `THREE.AdditiveBlending` (Dark) vs `THREE.NormalBlending` (Light), `frustumCulled={false}` with explicit `boundingSphere`, and full `disposeRiverGpuResources()` cleanup.
