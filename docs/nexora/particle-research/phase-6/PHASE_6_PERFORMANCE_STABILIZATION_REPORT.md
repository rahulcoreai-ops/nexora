# Phase 6 — Performance Stabilization Report (Checkpoint B)

**Status:** **PASS (Desktop) / Known Compositor Trade-off Documented**

## Baseline vs. Final Measurements (`1440×900` Headed Chromium)
- **GPU Particle Pass (`EXT_disjoint_timer_query_webgl2`):** `0.197–0.613 ms` across all states (`1` draw call/frame, `0` disjoint frames).
- **Main-Thread `rAF` (Phase 5 Final):**
  - `riverActiveHero`: `21.64 ms` mean (`46.2 FPS`), `33.8 ms` P95, `0` frames `> 50 ms` (improved from `21.97 ms` / `1` spike `> 50 ms`).
  - `aiWorkspace`: `17.66 ms` mean (`56.6 FPS`), `32.6 ms` P95, `3` frames `> 33 ms` (improved from `17.80 ms` / `5` frames `> 33 ms`).
  - `footer` / `chatbotOpen`: `34.87 ms` / `39.15 ms` mean (`0.207 ms` / `0.197 ms` GPU).
- **Compositor Stabilization Decision:** No Liquid Glass `backdrop-filter` rules were stripped or degraded; the `~30 Hz` vsync quantization when large glass panels (`SiteFooter`, `ChatbotPanel`) sit over the `fixed` WebGL canvas is an honest browser-compositor trade-off rather than a shader defect.
