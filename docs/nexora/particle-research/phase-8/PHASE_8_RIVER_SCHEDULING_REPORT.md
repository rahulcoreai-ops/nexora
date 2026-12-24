# Phase 8 — River Animation Scheduling Report (Checkpoint D)

- Evaluated `RiverCanvas3D` `frameloop` (`"always"` vs `"demand"`), `TAB_HIDDEN`, `EXTENDED_IDLE`, and `ChatbotOpen` policies.
- **Decision:** Preserved continuous River animation (`frameloop="always"` when active & visible; `"demand"` under `prefersReducedMotion || isHidden || isBelowFooter`) so neither the Globe nor the River appears frozen while the user interacts with the Chatbot or reads the page.
- Fixing the compositor side (`Checkpoint C`) resolved `heroChatbotOpen` 30Hz quantization (`32.9 ms` -> `17.4 ms` median) without sacrificing River motion continuity.
