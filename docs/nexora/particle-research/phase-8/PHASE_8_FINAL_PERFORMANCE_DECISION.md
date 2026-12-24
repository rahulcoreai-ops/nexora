# Phase 8 — Final Performance Decision (Checkpoint H)

| Dimension | Classification | Evidence |
|---|---|---|
| Root cause identified | **PASS** | Nested Footer blur + `#get-started` 3D orbital blur (`Footer`) and full-panel `575×680` Chatbot blur over fixed WebGL canvas (`ChatbotOpen`) |
| Root cause experimentally verified | **PASS** | Controlled A/B experiments B, B2, C, D, F, F2 (`phase8-isolation.json`) |
| Production fix implemented | **PASS** | `src/app/globals.css` + `src/components/chatbot/chatbot-panel.tsx` |
| Footer performance | **PASS** (Partial / Honest) | `36.06 → 33.79 ms` mean, `>50ms` spikes `7 → 1`; remaining cost is `#get-started` orbital cards in upper viewport |
| Chatbot performance | **PASS** | `heroChatbotOpen`: `26.96 → 23.48 ms` mean, **`32.9 → 17.4 ms` median**, `>33ms` frames `-42.9%` |
| Liquid Glass fidelity | **PASS** | `.nx-footer-glass` & `.nx-chatbot-header` keep `backdrop-filter: blur(12px) saturate(125%)` |
| River animation continuity | **PASS** | Continuous `THREE.Points` animation preserved (`0` freezes) |
| Mobile regression | **PASS** | `0` overflow across `430×932`, `390×844`, `360×780`; `maxDpr = 1` retained |
| Automated tests | **PASS** | `lint` (`0` errors), `typecheck` (`0` errors), `vitest` (`62/62`), `build`, `playwright` (`27/27`) |
| Remaining limitations | **PASS** (Documented) | `#get-started` orbital blur when visible above Footer; physical mobile validation still `INCONCLUSIVE` |
