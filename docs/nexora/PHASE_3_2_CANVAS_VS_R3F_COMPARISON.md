# Phase 3.2 — Canvas 2D vs. React Three Fiber Comparison & Recommendation

**Date:** 2026-12-15  
**Scope:** Evidence-based architectural comparison between the production **Canvas 2D River Engine** (`/`) and the isolated **React Three Fiber + Three.js Prototype** (`/river-prototype`).

---

## 1. Side-by-Side Comparison Matrix

| Criterion | Canvas 2D Production Engine (`/`) | R3F + Three.js Prototype (`/river-prototype`) | Assessment |
|---|---|---|---|
| **1. Visual River Quality** | Crisp sprite-stamped Core, Secondary, Spark, and Mist layers calibrated for NEXORA glass cards. | Ultra-dense `4,200–8,000` GPU shader particles with smooth Gaussian falloff. | **R3F slight edge** at high density, though Canvas 2D achieves strong visual clarity after Phase 3.1. |
| **2. Particle Cohesion** | Even sequential spacing (`~6,400` pool, `~670` drawn per viewport). | Seamless filament continuity at `4,200–8,000` points with zero CPU loop cost. | **R3F edge** for multi-thousand point smoothness. |
| **3. Depth** | Simulated depth via Layer A–D size, speed, and alpha variance. | True 3D Z-depth (`z ∈ [-1.3, +0.55]`), perspective point attenuation, and camera parallax. | **R3F wins** on true 3D spatial depth. |
| **4. Scroll Responsiveness** | Imperative `motion/react` `useScroll`/`useVelocity`/`useSpring`; `0` scroll-jacking. | Identical `motion/react` driver mapped into GPU vertex uniforms + camera lerp. | **Tie** (same Motion scroll foundation). |
| **5. Interaction Quality** | Per-particle `wakeDx`/`wakeDy` relaxation memory creates persistent water-like wake. | Stateless GPU shader radial+tangential deflection (instant wake without per-particle wake memory). | **Canvas 2D edge** on persistent fluid wake trail unless R3F adds ping-pong FBO/CPU buffers. |
| **6. Headed Chrome Performance** | `21.28 ms` idle (`47.0 fps`) / `27.32 ms` scroll (`36.6 fps`) on full NEXORA DOM; `16.57–16.63 ms` (`60.1–60.3 fps`) when Hero typing & nav blur settle (`0.95 ms` isolated draw). | `16.65–16.68 ms` (`60.0 fps`) idle and scroll across `1,800–8,000` pts (`0.00–0.01 ms` JS update) on simplified prototype DOM. | **R3F faster for >2k particles**, *but* Phase 3.1 proved `/` framerate is governed by DOM/CSS compositing (`.nx-glass-nav` `backdrop-filter` + `HeroSimulation`), not Canvas 2D draw time. |
| **7. Mobile Performance (`390×844`)** | `16.68 ms` idle (`60.0 fps`), `18.01 ms` scroll (`55.5 fps`), `DPR = 1`. | `16.68 ms` idle (`60.0 fps`), `16.67 ms` scroll (`60.0 fps`), `1,150` pts. | **Tie** (~56–60 fps on tested hardware; Canvas 2D avoids mobile WebGL context startup). |
| **8. Memory Usage** | `12.87–18.93 MB` before -> `15.28–16.35 MB` after (`~250 KB` SoA pool). | `11.03–28.85 MB` before -> `13.26–21.04 MB` after (+WebGL shader/texture buffers). | **Canvas 2D lower** & simpler memory footprint. |
| **9. Bundle-Size Impact** | **`0 KB` extra dependencies** (entire `/` page: `909.7 KB` raw / **`284.4 KB` gzipped**). | **`+1,180.0 KB` raw (`+319.3 KB` gzipped)** for `three@0.187.0` + `@react-three/fiber@9.8.2` chunks alone. | **Canvas 2D wins decisively** (+112% bundle overhead for R3F). |
| **10. Init & Loading Cost** | Zero external chunk load; `0` console warnings; works without WebGL. | Requires WebGL2/WebGL context + `THREE.Clock` deprecation warning (`three@0.187.0` + R3F `9.8.2`). | **Canvas 2D wins** on reliability & zero warnings. |

*Note on fairness:* `/` hosts the complete NEXORA landing DOM (`NavigationMenu` `backdrop-filter`, `HeroWorkspace` 3D tilt, `HeroSimulation`, 4 workflow cards, Playground, Academy, Devices, Pricing), whereas `/river-prototype` hosts 7 lightweight cards without sticky `backdrop-filter`. Direct GPU particle offload in R3F (`0.01 ms` JS vs `0.95 ms` Canvas 2D) is real, yet on `/` it would still sit behind `.nx-glass-nav` and would not eliminate DOM/compositor costs.

---

## 2. Browser Compatibility & Risks

- **Compatibility:** Works cleanly on Chrome, Chromium, and WebGL2-capable Safari/Firefox desktop/mobile browsers; requires `WebGLErrorBoundary` + `webglcontextlost` static fallback for restricted/software WebGL environments.
- **Key Risks of Adopting R3F in Production Now:**
  1. **Bundle bloat (`+319.3 KB` gzipped):** More than doubles the landing page's JavaScript payload strictly for an ambient background layer.
  2. **React 19 strict coupling (`react >=19 <19.4`):** Upgrading React to `19.4+` requires waiting on a compatible R3F release, and R3F `9.8.2` currently emits a `THREE.Clock` deprecation warning with `three@0.187.0`.
  3. **Maintenance surface:** Splits the codebase between React 19 ESLint immutability rules and WebGL shader/texture lifecycle management (`FloatType` `DataTexture`, manual `dispose()`).

---

## 3. Final Recommendation

**Recommendation: REJECT production migration to React Three Fiber for the landing-page River of Intelligence; retain Canvas 2D as the primary production engine.**

**Rationale:**
1. The Phase 3.1 Canvas 2D engine already delivers cohesive, art-directed particle flow across all 7 sections and Dark/Light themes with `~0.95 ms` frame draw cost, `0` console warnings, zero external runtime dependencies, and universal compatibility.
2. Adding `+319.3 KB` gzipped (`1.18 MB` raw) of Three.js + R3F strictly for a subtle backdrop layer degrades first-load performance disproportionately compared to the modest visual gain of 3D Z-parallax.
3. Should NEXORA later introduce interactive 3D product workspaces or WebGL-first Academy visualizations where Three.js carries core product weight, a **Hybrid** dynamic import could be revisited—until then, keep R3F isolated in `/river-prototype` (or remove the prototype dependencies prior to production release if not proceeding).

*Awaiting explicit user approval before making any production migration or cleanup decision.*
