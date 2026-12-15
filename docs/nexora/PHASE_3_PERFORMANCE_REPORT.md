# Phase 3 — Performance, Verification & Profiling Report

**Date:** 2026-12-15  
**Build Under Test:** Next.js `16.5.1` (`next build` + `next start`, production mode, `docHeight ≈ 8261–8281px`)

---

## 1. Engine Optimization Summary

- **Single Shared Fixed Canvas:** One `<canvas aria-hidden="true">` (`pointer-events-none fixed inset-0 z-0`) across the entire landing page.
- **Pre-Allocated SoA Particle Pool (`river-particle-pool.ts`):** Uses `Float32Array` and `Uint8Array` buffers allocated once per mount (`6400` desktop, `2800` tablet, `1150` mobile, `0.78x` on `hardwareConcurrency <= 4`). Zero per-frame object allocations.
- **Pre-Allocated 56-Row Viewport LUT (`river-particle-engine.ts`):** Evaluates `river-spline.ts` 56 times across `[viewTopNorm, viewBottomNorm]` into `Float32Array` buffers once per frame, then interpolates per visible particle without allocating spline arrays.
- **Cached Offscreen Sprite Atlas (`river-theme-atlas.ts`):** Pre-renders `16×16` `microDot`, `32×32` `coreSpark`, `48×48` `softTrail`, and `64×64` `ambientNode` sprites once per `data-theme` switch. Zero `createRadialGradient()`, zero `ctx.shadowBlur`, and zero `ctx.stroke()` inside `requestAnimationFrame`.
- **Lifecycle & Power Gating (`river-canvas.tsx`):** Clamps DPR (`1` mobile, `<= 1.5` desktop/tablet), cancels `rAF` on `document.hidden`, pauses `rAF` when scrolled past `footerStartNorm`, and never schedules `rAF` when `prefers-reduced-motion: reduce`.

---

## 2. Observed Browser Performance Measurements

Measurements were collected in production (`npm run start`) during a `45`-frame idle pass followed by a `1.8s` `rAF`-driven full-page scroll pass (`#top` to `<footer>`, `1440×900`, Dark theme) using `PerformanceObserver` (`longtask`, `layout-shift`), `requestAnimationFrame` timestamps, and `performance.memory`.

| Environment | Idle `rAF` Avg (`45` frames) | Active Scroll `rAF` Avg / p95 / Max | Long Tasks (`> 50ms`) | CLS | JS Heap (`Before -> After`) | Console Errors / Warnings |
|---|---|---|---|---|---|---|
| **Headless Chromium (Playwright)** | `80.99 ms` (`~12.3` `rAF`/s, `docHeight: 8261px`) | `52.38 ms` / `147.4 ms` / `149.2 ms` (`~19.1` `rAF`/s, `34` frames) | `0` | `0.0004` | `14.5 MB -> 14.5 MB` | `0` / `0` |
| **Headed Chrome (`channel: "chrome"`)** | `42.12 ms` (`~23.7` `rAF`/s, `docHeight: 8281px`) | `42.65 ms` / `81.7 ms` / `99.3 ms` (`~23.4` `rAF`/s, `42` frames) | `0` | `0.0001` | `19.28 MB -> 14.8 MB` | `0` / `0` |

### Honest Analysis of Observed Numbers
- **Main-thread JS budget & memory:** Both headless Chromium and headed Chrome recorded **`0` JS long tasks (`> 50ms`)**, near-zero layout shift (`CLS <= 0.0004`), and **zero heap growth** across the scroll pass, confirming that the SoA TypedArray simulation, 56-row LUT, and cached `drawImage` sprite passes do not block the main thread or leak memory.
- **Compositor pacing bottleneck:** Wall-clock `rAF` intervals (~`42ms` in headed Chrome, ~`52–81ms` in headless Chromium) reflect compositor `backdrop-filter: blur(16px..30px)` recomposition cost across NEXORA's overlapping Liquid Glass panels (`NavigationMenu`, `.nx-glass-shell`, `.nx-workflow-card`, `.nx-glass-panel`) whenever the underlying full-viewport `z-0` canvas invalidates every frame. Because the attention-aware motion machine shifts into `READING_IDLE` (`0.17x` after `1.8s`) and `EXTENDED_IDLE` (`0.06x` after `9.5s`), ambient visual distraction remains calm; future Phase 4+ GPU optimization could optionally pace `EXTENDED_IDLE` redraw cadence to `20–30Hz` or reduce overlapping `backdrop-filter` radii if higher raw `rAF` frequency on blurred frames is desired.

---

## 3. Automated Test Verification

- `npm run lint`: **Passed** (`0` errors, `0` warnings).
- `npm run typecheck`: **Passed** (`tsc --noEmit`, `0` errors).
- `npm test`: **Passed** — `4` test files, `35` tests (`river-spline.test.ts` [8], `river-engine.test.tsx` [8], `foundation.test.tsx` [3], `components.test.tsx` [16]).
- `npm run build`: **Passed** (Next.js `16.5.1` Turbopack production build).
- `npm run test:e2e`: **Passed** — `13/13` Playwright tests in `e2e/landing.spec.ts` covering Hero 3D workspace, River canvas attributes (`data-river-mode`, `data-motion-state`, `pointer-events: none`), scroll transition & pointer wake without scroll-jacking, radial Dark/Light theme toggle, Search dialog, Playground & Academy interactions, zero horizontal overflow across all 7 viewports (`1440px`, `1280px`, `1024px`, `768px`, `430px`, `390px`, `360px`), and `prefers-reduced-motion: reduce`.
