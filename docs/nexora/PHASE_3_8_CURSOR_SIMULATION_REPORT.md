# NEXORA — Phase 3.8 Animated Demo Cursor Report

**Module Architecture:** `src/components/marketing/workspace-demo-cursor.tsx` + `src/components/marketing/workspace-showcase-app.tsx`

---

## 1. Guided Sequence & Unified Source of Truth

The automated pointer walkthrough executes directly against the same state handlers used by interactive users (no duplicated fake dashboard):

1. **Scope Move & Click (`scope-web-app`):** Moves smoothly to the `Web App` scope button (`"Selecting scope"` → `"Web App selected"`) and activates `Web App`.
2. **Goal Entry (`composer`):** Glides into `#workspace-demo-prompt` (`"Writing goal"` → `"Typing goal"`) and types `"Create a responsive learning platform with courses and progress tracking."`
3. **Discovery Execution (`run`):** Moves to the `Run` CTA (`"Running discovery"` → `"Analyzing prompt"`) and triggers the real 4-stage `Requirement Discovery Pipeline` (`Understanding goal` → `Identifying reqs` → `Structuring prompt` → `Preparing workflow`).
4. **Prompt Coach Switch (`coach-tab`):** Moves to the `Coach` inspector tab (`"Prompt Coach ready"` → `"Inspecting Prompt Coach"`), revealing dynamic Goal/Audience/Missing/Constraints/Format analysis.
5. **Compare Toggle (`compare`):** Moves to `Compare` (`"Comparing input vs improved"` → `"Compare & refine"`) to reveal the side-by-side comparison before releasing cleanly (`"completed"`).

---

## 2. DOM Alignment, Non-Blocking & Interruptibility Guarantees

- **Element-Anchored Coordinates:** Every target (`scopeWebAppRef`, `promptRef`, `runBtnRef`, `coachTabRef`, `compareBtnRef`) is measured relative to `[data-testid="workspace-showcase-app"]` using `getBoundingClientRect()` deltas (`pointer-events: none`) and kept synced via `ResizeObserver` (`insideAppBounds: true` verified across `1440×900`, `1280×800`, `1024×768`, and `768×1024`).
- **Real Input Safety:** Never moves the OS cursor or synthesizes browser pointer events; any real user `isTrusted` `pointerdown` or `keydown` inside the workspace immediately sets `data-demo-status="interrupted"` and yields manual control without blocking clicks or typing.
- **Explicit Controls:** Clear `Auto Demo Playing` / `Interactive Demo` label, `Pause Demo` / `Replay Demo` buttons, mobile fallback (`< 768px` disables the desktop mouse pointer silhouette in favor of focus ring highlights), and `prefers-reduced-motion` static bypass (`data-demo-status="completed"`).
