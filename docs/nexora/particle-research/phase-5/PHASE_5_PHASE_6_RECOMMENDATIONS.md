# Phase 5 — Phase 6 Recommendations

**Do Not Start Phase 6 Without Explicit Approval.**

1. **Physical Mobile Device Testing:** Run `/river-experiments/phase-3?experiment=mobile-dpr` on physical Android Chrome and iOS Safari hardware to measure real battery/thermal behavior before considering `DPR 1.25`.
2. **Compositor Relief for `Footer` / `ChatbotOpen` (Optional):** If desired, evaluate throttling `frameloop` during `EXTENDED_IDLE` or when `.nx-chatbot-panel` is open on low-power devices, or reducing `backdrop-filter` blur radius slightly on `SiteFooter` in a dedicated UI pass.
3. **Phase 3 Lab Archival:** Decide whether to keep `/river-experiments/phase-3` or archive it once physical mobile validation is complete.
