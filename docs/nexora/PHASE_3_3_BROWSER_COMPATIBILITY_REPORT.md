# NEXORA — Phase 3.3: Browser Compatibility & Fallback Report

## 1. Compatibility Test Matrix

| Browser / Environment | Status in Verification | Observed River Backend | Console Errors / Warnings | Notes |
| --- | --- | --- | --- | --- |
| **Google Chrome (`Headed`, macOS `ANGLE Metal Renderer: AMD Radeon Pro 5300M`)** | **Verified** | `r3f-webgl` (`HIGH` desktop, `LOW` mobile) | **`0` errors / `0` warnings** | Steady 60Hz (`0%` missed on Hero Scroll, How It Works, Adaptive Convergence). Zero `THREE.Clock` deprecation warning after pinning `three@0.182.0`. |
| **Playwright Chromium (`Headless`, `chromium-1259`)** | **Verified (`14/14` E2E)** | `r3f-webgl` | `0` JS/React/Three warnings* | *Note: macOS `chromium_headless_shell` software OpenGL/Skia compositor logs Chromium's internal `GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels` on WebGL compositing in headless mode; Headed Chrome with real Metal ANGLE emits zero driver messages. |
| **Simulated WebGL Unavailable (`getContext('webgl2'|'webgl') => null`)** | **Verified (`E2E #14` & `Vitest`)** | **Canvas 2D fallback (`<canvas>`)** | `0` errors / `0` warnings | `isWebGLAvailable()` triggers `onFallbackRequired("webgl-unavailable")`; mounts `RiverOfIntelligenceCanvas` seamlessly. |
| **Prefers Reduced Motion (`(prefers-reduced-motion: reduce)`)** | **Verified (`E2E #13` & `Vitest`)** | `reduced-static` | `0` errors / `0` warnings | Renders `RiverStaticFallback`, downloads `0 KB` Three/R3F chunks, sets `data-motion-state="REDUCED_MOTION"`, schedules 0 RAF loops. |
| **WebKit / Safari** | **Not Executed Automatedly** | Untested in WebKit | N/A | `/Applications/Safari.app` and `/System/Cryptexes/App/usr/bin/safaridriver` exist on host, but Playwright WebKit runner binary (`ms-playwright/webkit-2405/pw_run.sh`) is not installed. |
| **Firefox** | **Not Executed** | Untested in Firefox | N/A | Firefox application and Playwright Firefox binary (`ms-playwright/firefox-1586`) are not installed on this machine. |

---

## 2. Resilience & Lifecycle Safeguards Verified

### WebGL Fallback Chain
`RiverRenderer` (`src/components/river/river-renderer.tsx`) implements a strict 3-tier safety hierarchy:
1. **Static Reduced Motion (`reduced-static`):** Active before dynamic import when `(prefers-reduced-motion: reduce)` is true or during initial SSR/Hero mount (`pre-r3f-fallback`).
2. **R3F WebGL (`r3f-webgl`):** Activated cleanly via `requestIdleCallback` when WebGL2/WebGL is present and `?river=2d` is not requested.
3. **Canvas 2D Fallback (`canvas-2d`):** Triggered immediately if:
   - `isWebGLAvailable()` returns `false`,
   - `RiverWebGLErrorBoundary` catches any runtime shader/WebGL exception during render,
   - `webglcontextlost` fires on `gl.domElement` (calling `event.preventDefault()` and invoking `onFallbackRequired("webgl-context-lost")`), or
   - `?river=2d` is explicitly passed.

### Visibility, Resize & Context Cleanup
- **Tab Visibility (`visibilitychange` / `blur`):** Transitions state machine to `TAB_HIDDEN`, setting `<Canvas frameloop="demand">` cleanly. Restores smoothly (`READING_IDLE`) when tab returns to visible (`EXTENDED_IDLE -> TAB_HIDDEN -> READING_IDLE` verified directly in Headed Chrome).
- **Below-Footer Pause:** Pauses continuous `frameloop` scheduling while scrolled completely past `#get-started` into the footer.
- **Responsive DPR & ResizeObserver:** `<Canvas dpr={[1, maxDpr]}>` caps DPR to `1.0` on mobile, `1.25` on `medium`, and `1.5` on `high` desktop, protecting battery and GPU memory on Retina/high-DPI screens. `ResizeObserver` triggers DOM section re-measurement without allocating new `DataTexture` instances (updates existing `Float32Array` buffer in-place with `tex.needsUpdate = true`).
- **GPU Disposal on Unmount:** Verified in `src/tests/river-r3f.test.tsx` (`BufferGeometry.dispose()`, `ShaderMaterial.dispose()`, `DataTexture.dispose()` each called cleanly upon unmount).

---

## 3. Recommended Pre-Release Manual Check

Because WebKit and Firefox binaries were unavailable in the automated Playwright environment on this host, we recommend running a quick manual visual verification in macOS **Safari** (`#0B0D0C` Dark + `#F6F7F3` Light, checking `RGBAFormat`/`FloatType` `DataTexture` support — WebGL2 supports `OES_texture_float_linear` / `NearestFilter` float textures in Safari 15+) and **Firefox** before public launch.
