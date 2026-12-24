# Phase 8 — Before / After Benchmark Report (Checkpoint F)

**Test Conditions:** Production build (`next build` + `next start`), headed Chromium (`1440×900`, `DPR 1`, Dark theme), identical `phase8-compositor-audit.mjs` harness.

| State | Before Mean / Median `rAF` (FPS) | After Mean / Median `rAF` (FPS) | Before `>33ms` / `>50ms` | After `>33ms` / `>50ms` | GPU Pass (After) |
|---|---|---|---|---|---|
| **Hero** | `22.00 / 16.9 ms` (`45.5`) | `21.64 / 17.2 ms` (`46.2`) | `15 / 0` | `10 / 0` | `0.425 ms` |
| **AI Workspace** | `18.13 / 16.7 ms` (`55.2`) | `17.90 / 16.7 ms` (`55.9`) | `4 / 0` | `3 / 0` | `0.213 ms` |
| **Playground** | `27.26 / 32.8 ms` (`36.7`) | `27.24 / 32.6 ms` (`36.7`) | `19 / 1` | `18 / 0` | `0.209 ms` |
| **Pricing** | `28.39 / 33.1 ms` (`35.2`) | `28.32 / 32.9 ms` (`35.3`) | `22 / 0` | `16 / 0` | `0.183 ms` |
| **Footer** | `36.06 / 33.4 ms` (`27.7`) | **`33.79 / 33.3 ms`** (`29.6`) | `29 / 7` | **`29 / 1`** (`-85.7%` `>50ms`) | `0.182 ms` |
| **Footer + Chatbot** | `40.41 / 34.0 ms` (`24.7`) | **`35.93 / 33.5 ms`** (`27.8`, `-11.1%`) | `36 / 5` | **`30 / 2`** | `0.169 ms` |
| **Hero + Chatbot Open** | `26.96 / 32.9 ms` (`37.1`) | **`23.48 / 17.4 ms`** (`42.6`, `-12.9%`) | `21 / 0` | **`12 / 0`** (`-42.9%`) | `0.224 ms` |

- **Key Result:** `heroChatbotOpen` broke out of 30Hz vsync quantization (`32.9 ms` → **`17.4 ms` median**), and `footer` / `footerPlusChatbot` dropped `>50ms` spikes by `85.7%` / `60%`.
- **Remaining Limitation at Footer:** `#get-started`'s continuous `useAnimationFrame` 3D orbital `backdrop-blur` cards remain in the upper half of the `900 px` viewport when scrolled to `Footer`, accounting for the remaining `~13.5 ms` delta (`expB2_footerNoGetStarted = 20.24 ms`, `16.9 ms` median, `49.4 FPS`).
