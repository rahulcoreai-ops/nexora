# NEXORA — Phase 3.8 AI Workspace Compact Design Report

**Objective:** Reduce the oversized `#workspace` section footprint (`1152 px` section / `991 px` workspace frame) by 25–30%+ while preserving full interactivity, legibility, and NEXORA's Obsidian/Ivory/Chartreuse aesthetic.

---

## 1. Before vs After Footprint Measurements (Chromium `next start`)

| Metric | Phase 3.7 Live Audit (Before) | Phase 3.8 Production (After) | Reduction |
| --- | --- | --- | --- |
| `#workspace` Section Height (`1440×900`) | `1152 px` | **`636 px`** | **`-44.8%`** |
| Workspace Frame (`1440×900`) | `924 × 991 px` | **`898 × 523 px`** | **`-47.2%` height** |
| Workspace Frame (`1280×800`) | — | **`838 × 562 px`** | Fits inside 800 px laptop viewport |
| Workspace Frame (`1024×768`) | — | **`602 × 700 px`** | Side-by-side 2-pane retained |
| Workspace Frame (`768×1024` Tablet) | — | **`720 × 611 px`** | Fits inside 1024 px tablet frame |

---

## 2. Structural Refactor Decisions

1. **Editorial-to-Workspace Ratio (`~30–34%` / `~66–70%`):** Left column (`lg:grid-cols-[minmax(280px,330px)_minmax(0,1fr)] xl:grid-cols-[346px_minmax(0,1fr)]`) keeps concise `AI WORKSPACE` eyebrow, 2-line description, and **3 compact benefit cards** (`Structured Prompt Input`, `Live Prompt Coach`, `Discovery & Iteration`) instead of 4 tall cards.
2. **Project Selector Consolidation:** Replaced the duplicated left vertical application sidebar (`164 px` chrome column) with a unified top application bar featuring `NEXORA` mark, Project Selector dropdown (`Web App MVP`, `Brand Assets`, `Research Notes`, `+ New Project`), `Context Active` toggle, `Demo Controls` (`Pause Demo` / `Replay Demo`), `Share`, and `More` (`Reset Demo`).
3. **Tabbed Contextual Inspector Drawer:** Replaced vertically stacked right-hand panels with a focused 3-tab drawer (`Coach`, `Discovery`, `Output`), displaying one clear inspector pane at a time alongside the primary composer + 4-stage `Discovery Pipeline` + editable `Refinement Preview`.
4. **Adaptive Intelligence Boundary Preserved:** `#adaptive-intelligence` remains a separate memory-control showcase (`Conversation context`, `Project-specific memory`, `User preferences`, `Feedback and corrections`, `Isolation Boundary`, `Retention Policy`, `Revoke Entry`) transitioning cleanly into `#workspace`.
