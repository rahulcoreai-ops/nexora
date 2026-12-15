# Phase 3.1 — Root Cause Report (Visual Quality & Performance)

**Date:** 2026-12-15  
**Scope:** Empirical visual & performance audit of Phase 3 River of Intelligence (`src/components/river/*`, `src/app/globals.css`, `src/components/marketing/*`).

---

## 1. Visual Root-Cause Answers (Baseline Screenshots & Code Audit)

1. **Why does the river still read as scattered particles rather than a continuous stream?**  
   In `river-particle-pool.ts`, both vertical jitter (`yNorm = (i + 0.12 + r1 * 0.76) / capacity`) and strand assignment (`strandNorm = r2`) are random per index, and `size` / `baseAlpha` also vary randomly. Particles along a given filament clump in pairs and leave `30–50px` gaps rather than forming an evenly spaced flowing current.
2. **Why do some particle clusters look disconnected?**  
   All strands share nearly identical weights (`strandSpreadRatio = 0.42`, `primaryWaveRatio = 0.40`, `secondaryWaveRatio = 0.18`) and uniform size/alpha curves. Without a clearly denser, brighter **Core Current** anchoring **Secondary Braided Strands**, individual clusters separate visually when strands cross or diverge.
3. **Why does the river lose visual continuity between Hero and How It Works?**  
   In `river-spline.ts`, `evaluateFieldProfile` and `evaluateBranchOffset` start ramping `distWeight = bellWeight(y, distStart, distEnd, 0.055)` before `#how-it-works` begins (`y = 0.055..0.10`), splitting the single Hero stream while it is still passing behind the Hero `.nx-glass-shell` workspace frame (`col-span-7`). Because the Hero workspace obscures the right-hand split, particles appear cut off and re-emerge as separate streams inside How It Works.
4. **Are particles distributed evenly across the intended spline?**  
   Vertically (`yNorm ∈ [0, 1]`), yes (stratified across `6400` indices). Laterally across each stream, no — random `strandNorm` (`r2`) plus `bell * 2.1` scatter on 20% of particles creates uneven density pockets rather than a dense core with smooth feathered edges.
5. **Are particles moving along coherent flow vectors?**  
   Mostly yes (`yNorm` advances deterministically with `speedJitter` and smooth spline `sampleRiverPoint`), except where `expW` orbital eddies and `waveA`/`waveB` phases cross abruptly when `strandCount` jumps from `6` (`Hero`) to `3` (`Distribution`) at `distW > 0.35`.
6. **Is the actual draw count lower than the configured pool capacity?**  
   Yes — intentionally, due to viewport culling (`~10.9%` of the `8,261px` document fits in a `900px` viewport: `~670–720` particles drawn out of `6,400`), plus `clarityKeep` culling in Pricing (`~80%` culled). However, in multi-branch `How It Works`, dividing those `~670` particles across `4 × 3 = 12` strands leaves only `~55` particles per sub-strand over `900px`.
7. **Is the canvas rendering too many invisible particles?**  
   No; particles below `alpha < 0.014` or `footerFade <= 0.005` are skipped before `drawImage`. However, `16×16` `microDot` sprites drawn at `3.4–6.2px` have a sub-pixel solid center (`~1.2px`), making small particles look overly faint against `#0B0D0C` and `#F6F7F3` at normal viewing scale.
8. **Are particles being culled or recycled prematurely?**  
   World-space wrapping (`-0.02 .. 1.02`) happens strictly outside the visible region. However, `clarityKeep` culling and sub-pixel sprite fade make low-alpha edge particles visually vanish prematurely.
9. **Are sprite sizes and alpha values appropriate at actual browser display scale?**  
   At `1440×900` (`100%` scale), Core Current micro-particles need a stronger core-to-skirt ratio (`0..0.42` opaque core on `microDot`, `4.2–7.0px` core stream) and clearer luminance separation between **Core Current**, **Secondary Strands**, and **Accent Sparks** so the river reads effortlessly even when zoomed out.

---

## 2. Controlled Performance Root-Cause Investigation

All 8 controlled scenarios were measured on the live production build (`next start`, `1440×900`, Dark theme, `ACTIVE_SCROLL`, `60` `rAF` frames per scenario) in both **Headed Chrome (`channel: "chrome"`)** and **Headless Chromium**.

### 2.1 Headed Chrome Results (`1440×900`, `DPR = 1`)
| Scenario | Avg `rAF` Interval | p50 / p95 / Max `rAF` | Approx FPS | Missed (`> 20ms`) | Avg `drawImage` Calls/Frame | Isolated 650-Draw CPU | Long Tasks (`> 50ms`) |
|---|---|---|---|---|---|---|---|
| **A: River ON, Current Liquid Glass (`blur(30/24/22/16px)`)** | `47.26 ms` | `44.5 / 76.5 / 99.3 ms` | `21.2` | `100.0%` | `668` | `0.947 ms` | `0` |
| **B: River DISABLED, Same Liquid Glass** | `17.18 ms` | `16.9 / 22.0 / 26.4 ms` | `58.2` | `8.3%` | `0` | `0.580 ms` | `0` |
| **C: River ON, `backdrop-filter: none`** | `16.72 ms` | `16.8 / 18.5 / 21.3 ms` | `59.8` | `1.7%` | `672` | `1.033 ms` | `0` |
| **C2: River ON, Tuned Blur (`14/12/10/8px`)** | `27.19 ms` | `26.0 / 38.3 / 40.6 ms` | `36.8` | `100.0%` | `665` | `0.883 ms` | `0` |
| **C3: River ON, Blur ONLY on `.nx-glass-nav` (`blur(10px)`)** | **`17.09 ms`** | **`17.0 / 19.8 / 21.5 ms`** | **`58.5`** | **`3.3%`** | **`676`** | **`0.930 ms`** | **`0`** |
| **C4: River ON, `blur(8px)` on Nav + 3D Shell** | `23.21 ms` | `23.1 / 28.5 / 38.1 ms` | `43.1` | `93.3%` | `664` | `0.967 ms` | `0` |
| **D: River ON, Reduced Density (`~25%` draws)** | `60.15 ms` | `59.1 / 97.3 / 100.3 ms` | `16.6` | `100.0%` | `673` (pre-skip) | `0.963 ms` | `0` |
| **E: River ON, `DPR = 1`** | `50.17 ms` | `47.0 / 75.4 / 77.0 ms` | `19.9` | `100.0%` | `658` | `0.903 ms` | `0` |

### 2.2 Headless Chromium Results (`1440×900`, software SwiftShader compositor)
- **A (`Current Glass`):** `79.71 ms` avg (`12.5` `rAF`/s, `0` long tasks)
- **B (`River Disabled`):** `29.65 ms` avg (`p50: 16.6 ms`, `33.7` `rAF`/s)
- **C (`No Blur`):** `55.06 ms` avg (`18.2` `rAF`/s)
- **C3 (`Nav Blur Only`):** `65.92 ms` avg (`15.2` `rAF`/s)

### 2.3 Definitive Bottleneck Diagnosis
1. **Canvas 2D JS & Draw Cost is NOT the Bottleneck:** Isolated 650-sprite Canvas 2D encoding takes **`0.85–1.03 ms`** per frame with `0` JS long tasks (`> 50ms`). Reducing particle density (`Case D`) or `DPR` (`Case E`) did NOT fix `rAF` pacing.
2. **The Actual Bottleneck IS Multi-Layer `backdrop-filter` Recomposition Over an Animated Full-Viewport Canvas:**  
   In Headed Chrome, removing `backdrop-filter` from the 3D-transformed `.nx-glass-shell` (`transform-style: preserve-3d` + `rotateY(-10.5deg)` + nested `.nx-glass-panel` blurs) and static section cards while keeping `.nx-glass-nav` at `backdrop-filter: blur(10px)` (**Case C3**) immediately restored pacing from **`21.2 FPS (47.26 ms)` -> `58.5 FPS (17.09 ms, p95 = 19.8 ms, 3.3% missed)`** — virtually identical to disabling the river completely (**Case B: `58.2 FPS`**) and removing blur entirely (**Case C: `59.8 FPS`**).
3. **Optimization Strategy:**
   - Keep `backdrop-filter: blur(10px) saturate(135%)` on the floating sticky `.nx-glass-nav` (and lightweight `.nx-glass-pill` only where not nested over animated blur, or reserve `backdrop-filter` strictly for `.nx-glass-nav`!).
   - Replace expensive live `backdrop-filter` on the 3D `.nx-glass-shell`, `.nx-workflow-card`, and `.nx-glass-panel` with rich layered translucent glass surfaces, specular `::before`/`::after` edges, and inner rim shadows (visually matching the existing Liquid Glass hierarchy without forcing Skia to re-blur `750×550px` 3D offscreen targets every frame!).
   - Also optimize Canvas 2D sprite batching (group/minimize `globalAlpha` state churn where practical, promote `<canvas>` with `will-change: transform` / `contain: strict`, and pace `EXTENDED_IDLE` cleanly).
