# Phase 21 — Product Card Visual Report

**Component:** `src/components/auth/auth-brand-showcase.tsx`

## 1. Six-Card Stack Dimensions & Legibility

- **Products Preserved:** `01 AI Workspace`, `02 Prompt Coach`, `03 Academy`, `04 Prompt Library`, `05 Projects`, `06 Playground`.
- **Upgraded Card Geometry:**
  - Desktop (`lg:`): `148px × 184px` (`rounded-[20px]`, `p-4`) inside a `max-w-[630px] lg:h-[256px]` stage.
  - Tablet (`sm:`): `130px × 158px` (`rounded-[18px]`, `p-3.5`).
  - Mobile: `104px × 126px` (`rounded-[16px]`, `p-2.5`).
- **Calibrated Depth Poses:** `DESKTOP_POSES`, `TABLET_POSES`, and `MOBILE_POSES` fan cards cleanly across the horizontal arc with `opacity` stepping from `1.0` down to `0.62` on desktop so inactive card icons, stage numbers, and titles remain readable.
- **Preserved Shuffle Controls:** `SHUFFLE_INTERVAL_MS = 2750`, `SHUFFLE_SPRING`, `IntersectionObserver`, `visibilitychange` tab pause, hover/focus pause, and `useReducedMotion()`.
