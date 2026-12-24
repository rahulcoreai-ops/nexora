# Phase 8 — Root-Cause Isolation Report (Checkpoint B)

**Methodology:** Single-variable controlled A/B experiments via `page.addStyleTag` on the production build (`phase8-isolation.json`).

| Experiment | Mean `rAF` | Median `rAF` | Est. FPS | `>33ms` / `>50ms` | Delta vs Baseline |
|---|---|---|---|---|---|
| **Baseline `footer`** | `36.06 ms` | `33.4 ms` | `27.7` | `29 / 7` | — |
| **Exp F2 (`footer`, WebGL canvas hidden)** | `31.36 ms` | `33.2 ms` | `31.9` | `27 / 0` | `-4.70 ms` (proves WebGL canvas is only a minor factor at Footer) |
| **Exp B (`footer`, `backdrop-filter: none`)** | `26.58 ms` | `32.6 ms` | `37.6` | `14 / 0` | `-9.48 ms` (nested Footer blur is a major factor) |
| **Exp B2 (`footer`, `#get-started` hidden)** | `23.18 ms` | `17.1 ms` | `43.1` | `18 / 0` | **`-12.88 ms`, median back to `17.1 ms`** (`#get-started` 3D orbital `backdrop-blur` cards in upper viewport) |
| **Baseline `heroChatbotOpen`** | `26.96 ms` | `32.9 ms` | `37.1` | `21 / 0` | — |
| **Exp C (`heroChatbotOpen`, no blur)** | `23.40 ms` | `17.2 ms` | `42.7` | `14 / 0` | **`-3.56 ms`, median back to `17.2 ms`** |
| **Exp D (`heroChatbotOpen`, `blur(8px)`)** | `27.32 ms` | `33.1 ms` | `36.6` | `27 / 0` | `+0.36 ms` (full-panel blur of any radius over live WebGL forces offscreen copy) |
| **Exp F (`heroChatbotOpen`, no WebGL canvas)** | `24.72 ms` | `17.6 ms` | `40.5` | `9 / 0` | `-2.24 ms`, median `17.6 ms` |

## Proven Root Cause
1. **Chatbot Open:** Full-panel `575×680` `backdrop-filter` over the continuously invalidating `fixed` WebGL canvas forced full-panel offscreen backdrop re-sampling every `16.6 ms`.
2. **Footer:** Double-nested `backdrop-filter` (`.nx-footer-newsletter-panel` inside `.nx-footer-glass`) **plus** `#get-started`'s continuous `useAnimationFrame` 3D orbital `backdrop-blur` cards visible in the upper half of the viewport when scrolled to Footer.
