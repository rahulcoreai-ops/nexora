# 11. Responsive and Accessibility QA

## 9-Viewport × Dark/Light Matrix
Verified `/dashboard/chat/d825b607-ecab-45ac-97f4-5f9a9abf686d` in live Chromium against production `next start`:
- `1920x1080`, `1728x1117`, `1440x900`, `1280x800`, `1024x768`, `768x1024`, `430x932`, `390x844`, `360x780`
- **Dark & Light Themes**: 18/18 runs passed with `overflow: false` (`scrollWidth <= innerWidth`) and `0` console/page errors.
- **Interactive Generative UI**: Verified live `Deep Research` submission, `TaskPlan`, `SourceCitations` chip `[2]` toggle, and mobile `RightContextualPanel` drawer dismissal on both `1440x900` and `390x844`.

## Accessibility
- Keyboard focus states (`focus-visible:outline-2 focus-visible:outline-nx-accent`), `aria-expanded`, `aria-pressed`, `role="menu"`, `role="dialog"`, `Escape` dismissal, and `useReducedMotion()` support across all new and upgraded components.
