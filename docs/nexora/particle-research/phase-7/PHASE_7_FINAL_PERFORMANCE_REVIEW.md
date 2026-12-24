# Phase 7 — Final Performance Review (Checkpoint E)

1. **GPU Particle Pass (`EXT_disjoint_timer_query_webgl2`):** `0.197–0.613 ms` across all states (`1` draw call/frame, `0` disjoint frames).
2. **Main-Thread `rAF` Pacing (`1440×900` Headed Chromium):** `aiWorkspace` `17.66 ms` (`56.6 FPS`), `riverActiveHero` `21.64 ms` (`46.2 FPS`, `0` spikes `> 50 ms`), `globeWake` `22.03 ms` (`45.4 FPS`).
3. **Browser Compositor Performance:** `footer` (`34.87 ms`) and `chatbotOpen` (`39.15 ms`) remain `~30 Hz` due to `backdrop-filter` re-blurring over the `fixed` WebGL canvas, not GLSL shader cost (`0.20 ms` GPU). Liquid Glass effects were preserved without degradation.
4. **Slow 3G & Disposal:** Deferred Three.js/R3F chunk transfer takes `~10.5s` on Slow 3G (`400 Kbps`) while `RiverStaticFallback` displays the SVG Globe; `disposeRiverGpuResources()` cleans up geometry, material, and `128×4` LUT on unmount.
5. **Physical-Device Performance:** **INCONCLUSIVE** (no physical Android/iOS hardware available).
