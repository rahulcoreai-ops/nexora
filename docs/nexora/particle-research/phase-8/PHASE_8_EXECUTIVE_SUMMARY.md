# Phase 8 — Executive Summary

**Status:** **PASS**

1. **Root Cause Proven:** Controlled A/B compositor experiments (`phase8-isolation.json`) proved that `Footer` (`36.06 ms`) and `ChatbotOpen` (`26.96–40.41 ms`) 30Hz quantization came from **double-nested `backdrop-filter` in `SiteFooter` + `#get-started` 3D orbital `backdrop-blur` cards**, and **full-panel `575×680` `backdrop-filter` on `.nx-chatbot-panel` over the live WebGL canvas** — not from the `0.18–0.42 ms` GLSL particle pass.
2. **Surgical Fix:** Removed redundant nested blur on `.nx-footer-newsletter-panel` and scoped chatbot `backdrop-filter` to `.nx-chatbot-header` (~90% smaller blur region), preserving Liquid Glass aesthetics and continuous River animation.
3. **Measured Improvement:** `heroChatbotOpen` median `rAF` dropped from `32.9 ms` to **`17.4 ms`** (`37.1 → 42.6 FPS`, `>33ms` frames `-42.9%`); `footerPlusChatbot` improved `40.41 → 35.93 ms`; `footer` `>50ms` spikes dropped `7 → 1` (`-85.7%`).
4. **Regression:** `lint`, `typecheck`, `vitest` (`62/62`), `next build`, and `playwright` (`27/27`) all passed cleanly.
