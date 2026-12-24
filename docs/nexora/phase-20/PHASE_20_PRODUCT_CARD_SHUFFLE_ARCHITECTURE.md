# Phase 20 — Product Card Shuffle Architecture Report

**Component:** `src/components/auth/auth-brand-showcase.tsx`

## 1. Six-Card Deck Definition (`SHOWCASE_CARDS`)

The showcase cycles continuously through six NEXORA product capabilities in deterministic order:

1. `01` — **AI Workspace**
2. `02` — **Prompt Coach**
3. `03` — **Academy**
4. `04` — **Prompt Library**
5. `05` — **Projects**
6. `06` — **Playground**

## 2. Motion & Lifecycle Controls

- **Cadence:** `SHUFFLE_INTERVAL_MS = 2750` foreground hold per card before advancing the deck index.
- **Spring Physics:** `SHUFFLE_SPRING` GPU-composited transforms (`transform`, `opacity`, `scale`) for smooth 3D depth-stack progression without layout thrashing.
- **Viewport Awareness:** `IntersectionObserver` pauses automatic shuffling when the showcase leaves the viewport.
- **Tab Visibility:** `visibilitychange` listener pauses the timer when the browser tab is hidden.
- **User Interaction:** Hover (`onMouseEnter`/`onMouseLeave`) and keyboard focus (`onFocus`/`onBlur`) pause the shuffle so users can inspect any card.
- **Accessibility:** `useReducedMotion()` disables automated shuffling when `prefers-reduced-motion: reduce` is active.
