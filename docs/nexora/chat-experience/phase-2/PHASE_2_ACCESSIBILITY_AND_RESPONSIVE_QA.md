# Phase 2 — Accessibility and Responsive QA

## 9-Viewport × Dark/Light Matrix (`qa_genui.mjs` against `next start`)
Verified `/dashboard/chat/d825b607-ecab-45ac-97f4-5f9a9abf686d` across all 9 required viewports in both Dark and Light themes (18 runs total):
- `1920x1080`, `1728x1117`, `1440x900`, `1280x800`, `1024x768`, `768x1024`, `430x932`, `390x844`, `360x780`
- **Horizontal Overflow**: `false` across all 18/18 runs.
- **Console / Page Errors**: `0` across all 18/18 runs.
- **Live Generative UI Check**: Verified `Deep Research` tool selection, `TaskPlan`, `SourceCitations` chip `[2]` toggle, and mobile `RightContextualPanel` drawer dismissal at `1440x900` and `390x844` (`genUiVerified: true`).

## Accessibility
- Visible `focus-visible:outline-2 focus-visible:outline-nx-accent` focus rings on all interactive buttons, sortable table headers, and citation chips.
- `aria-sort` on sortable `RecordsTable` columns, `aria-expanded` on disclosures/citations, `role="menu"` & `role="dialog"` with `Escape` and outside-click dismissal, and `useReducedMotion()` support.
