# Phase 3.1 — Performance Comparison Report (Before vs. After)

**Date:** 2026-12-15  
**Build Under Test:** Next.js `16.5.1` (`next build` + `next start`, `1440×900`, Dark theme)

---

## 1. Optimization Changes Implemented

1. **Eliminated Multi-Layer `backdrop-filter` Recomposition Over Animated Canvas (`src/app/globals.css`, `src/components/marketing/adaptive-intelligence-visual.tsx`):**
   - Kept live `backdrop-filter: blur(12px) saturate(145%)` on the floating sticky `.nx-glass-nav` and `WorkspaceSearchDialog` backdrop overlay (`backdrop-blur-xs`).
   - Removed live `backdrop-filter` from the 3D-tilted `.nx-glass-shell` (`transform-style: preserve-3d` + nested `AdaptiveIntelligenceVisual` `backdrop-blur-sm` layers), `.nx-workflow-card`, `.nx-glass-panel`, and `.nx-glass-pill`, preserving their translucent linear gradients, specular `::before`/`::after` borders, and rim shadows without forcing Skia offscreen 3D blur readbacks on every animated frame.
2. **Canvas Layer Isolation & Idle Pacing (`src/components/river/river-canvas.tsx`):**
   - Added `will-change-transform [contain:strict]` to `<canvas data-testid="river-of-intelligence-canvas">`.
   - Gently paced `EXTENDED_IDLE` redraw cadence to `~20Hz` (`>= 48ms`) when drift is `0.06x`, while keeping `ACTIVE_SCROLL`, `SECTION_TRANSITION`, and `READING_IDLE` at full native `rAF` rate.

---

## 2. Before vs. After Observed Browser Performance

### 2.1 Controlled 60-Frame Benchmark (`1440×900`, `ACTIVE_SCROLL`, `DPR = 1`)

| Metric | Phase 3 Baseline (`A`, Headed Chrome) | Phase 3.1 After (`A`, Headed Chrome) | Phase 3.1 `C3` / `E` (Headed Chrome) | Phase 3 Baseline (`A`, Headless) | Phase 3.1 After (`A`, Headless) |
|---|---|---|---|---|---|
| **Avg `rAF` Interval** | `47.26 ms` | `20.54 ms` | **`16.57–16.63 ms`** | `79.71 ms` | **`33.92 ms`** |
| **p50 / p95 / Max `rAF`** | `44.5 / 76.5 / 99.3 ms` | `20.3 / 22.6 / 23.2 ms` | **`16.7 / 18.4–19.3 / 19.8–19.9 ms`** | `74.9 / 124.7 / 138.3 ms` | **`34.0 / 35.3 / 35.6 ms`** |
| **Approx FPS** | `21.2 fps` | **`48.7 fps`** | **`60.1–60.3 fps`** | `12.5 fps` | **`29.5 fps`** |
| **Missed Frames (`> 20ms`)** | `100.0%` | `65.0%` | **`0.0%`** | `98.3%` | `100.0%` (software SwiftShader) |
| **Avg `drawImage` Calls/Frame** | `668` | `671` | `673–674` | `681` | `666` |
| **Isolated 650-Draw CPU** | `0.947 ms` | `0.953 ms` | `0.967–1.237 ms` | `0.760 ms` | `0.863 ms` |
| **Long Tasks (`> 50ms`)** | `0` | **`0`** | **`0`** | `0` | **`0`** |

### 2.2 Full-Page Scroll & Idle Profile (`verify-river.mjs`, `docHeight = 8261–8281px`)

| Metric | Phase 3 Baseline (Headed Chrome) | Phase 3.1 After (Headed Chrome) | Phase 3 Baseline (Headless) | Phase 3.1 After (Headless) |
|---|---|---|---|---|
| **Idle Avg `rAF` (`45` frames)** | `42.12 ms` (`23.7 fps`) | **`20.07 ms` (`49.8 fps`)** | `80.99 ms` (`12.3 fps`) | **`32.04 ms` (`31.2 fps`)** |
| **Active Scroll Avg `rAF`** | `42.65 ms` (`23.4 fps`) | **`31.48 ms` (`31.8 fps`)** | `52.38 ms` (`19.1 fps`) | **`18.56 ms` (`53.9 fps`)** |
| **Active Scroll p95 `rAF`** | `81.7 ms` | **`62.2 ms`** | `147.4 ms` | **`31.1 ms`** |
| **Long Tasks (`> 50ms`)** | `0` | **`0`** | `0` | **`0`** |
| **CLS** | `0.0001` | `0.0002` | `0.0004` | `0.0003` |
| **JS Heap (`Before -> After`)** | `19.28 -> 14.80 MB` | `16.33 -> 11.87 MB` | `14.50 -> 14.50 MB` | `16.31 -> 16.31 MB` |
| **Console Errors / Warnings** | `0 / 0` | **`0 / 0`** | `0 / 0` | **`0 / 0`** |

---

## 3. Honest Assessment of Target 60 FPS
- **Main-thread Canvas 2D work (`< 1.0 ms` per frame, `0` long tasks `> 50ms`)** comfortably meets a 60fps CPU budget (`< 16.6ms`).
- **In Headed Chrome**, removing 3D `.nx-glass-shell` and nested card `backdrop-filter` recomposition improved `rAF` pacing from **`21.2 fps (47.26 ms)` -> `48.7–60.3 fps (16.57–20.54 ms)`** (`0%` missed frames in `C3`/`E`, `0` long tasks). The remaining ~`3.9ms` difference between `A` (`20.54ms` right after `page.goto` + Hero typing simulation) and `E`/`C3` (`16.57–16.63ms` once Hero typing settles) reflects active `HeroSimulation` DOM text/caret updates + sticky `.nx-glass-nav` `blur(12px)` compositing over the animated canvas.
- **In Headless Chromium**, software SwiftShader compositing of `1440×900` frames improved nearly **3× on active scroll (`19.1 fps -> 53.9 fps`, `18.56 ms` avg)**, though idle software `rAF` remains capped around `~31 fps` (`32.04 ms`) due to software rasterization without GPU hardware acceleration.
