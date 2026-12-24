# Phase 5 — GPU Profiling & Bottleneck Separation Report

**Objective:** Separate GPU WebGL shader execution from main-thread `rAF` pacing and browser compositing.  
**Methodology:** Wrapped `WebGL2RenderingContext.prototype.drawArrays` with `EXT_disjoint_timer_query_webgl2` (`TIME_ELAPSED_EXT`, checking `GPU_DISJOINT_EXT` before reading `QUERY_RESULT`).

---

## 1. Key Finding: The Shader Is Not the Bottleneck

- Across every state (`pureGlobe`, `globeWake`, `riverActiveHero`, `aiWorkspace`, `playground`, `pricing`, `footer`, `chatbotOpen`), `drawCallsPerFrame` was **`1.0`**, `gpuDisjointCount` was **`0`**, and GPU particle pass execution took **`0.201 ms – 0.574 ms`** (`< 3.5%` of a `16.7 ms` frame budget).
- Meanwhile, `footer` (`0.207 ms` GPU) and `chatbotOpen` (`0.201 ms` GPU) exhibited `34.97 ms` and `36.82 ms` `rAF` intervals — proving that **browser compositing** (re-blurring full-resolution `backdrop-filter` glass surfaces on `SiteFooter`, `Pricing`, `ChatbotPanel`, and `Get Started` 3D transforms over an invalidating `fixed inset-0` WebGL canvas) drives the `33.3 ms` vsync quantization, **not** WebGL shader execution.
