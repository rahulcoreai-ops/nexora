# River of Intelligence — Implementation Phase Plan & Approval Gate

**Phase:** Phase 0 Blueprint (Awaiting Explicit User Approval Before Phase 1 Implementation)

---

## 1. Reuse vs Replace Inventory

| Existing Asset / System | Action | Justification |
|---|---|---|
| `next@16.5.1`, `react@19.3.1`, `typescript@6.0.3`, `tailwindcss@4.3.5` | **REUSE** | Verified baseline stack; zero upgrades needed. |
| `motion@15.0.2` (`MotionConfig`, `useScroll`, `useVelocity`, `useSpring`, `useReducedMotion`) | **REUSE** | Already installed; provides scroll-timeline velocity tracking without adding GSAP. |
| `@animateicons/react@0.13.1`, `next-themes@0.4.6`, `src/styles/tokens.css` | **REUSE** | Approved icon system, theme engine, and Obsidian/Ivory/Chartreuse palette. |
| `NavigationMenu`, `WorkspaceSearchDialog`, `ThemeToggle` radial overlay | **REUSE UNTOUCHED** | Recently verified (`0.9ms` toggle, functional `Cmd+K` search, `90%` capsule width). |
| `HeroSection` workspace preview, `HeroSimulation`, `AdaptiveIntelligenceVisual`, `HowItWorksCards` | **REUSE CORE UI** | Keep interactive UI components, 3D tilt shell, and 4-node structural connectors intact; add lightweight event/phase hooks (`heroPhase` / `workflowExecute`) only where river reactivity enhances clarity. |
| Static disconnected `<svg>` ribbons in `HeroSection` (lines 37–72) & `HowItWorksSection` (lines 16–63) | **REPLACE (CLEAN MIGRATION)** | Replace isolated static SVG curves with the continuous scroll-synced Canvas 2D River engine (retaining an ultra-lightweight reduced-motion static path fallback). |
| Duplicated `.nx-hero-stage` radial backgrounds on `DeviceShowcase` & `FinalCta` | **CONSOLIDATE** | Replace copied hero stage radial layers inside section cards with clean `.nx-glass-panel` surfaces so the continuous River stage owns environmental depth without competing gradients. |

---

## 2. Exact Proposed Implementation Sequence

### Phase 1 — Core Math, Landmarks & Canvas Foundation
**Scope:** Non-invasive foundational modules + pure unit tests (existing sections visually unchanged).
- **Files to Create:**
  - `src/components/river/river-stage-config.ts` — Declarative section config mapping (`#top` through `#get-started`).
  - `src/components/river/river-spline.ts` — Pure normalized cubic spline, multi-branch interpolation (`1 -> 4 -> 1 -> 2 -> 1`), and viewport-width tier calculators.
  - `src/components/river/river-theme-atlas.ts` — Offscreen sprite atlas generator driven by `--nx-accent` & `--nx-bg` in both Dark & Light modes.
  - `src/tests/river-spline.test.ts` — Deterministic Vitest unit suite for geometry, bounds, Pricing clarity clamp, and mobile single-channel folding.
- **Verification Gate:** `npm run lint && npm run typecheck && npm test`.

### Phase 2 — Scroll-Driven Canvas Engine & Page Integration
**Scope:** Connect `useScroll` / `useVelocity` / `useSpring`, DOM landmark `ResizeObserver`, pointer laminar wake, and mount inside `HomePage`.
- **Files to Create / Modify:**
  - Create `src/components/river/river-canvas.tsx` (`"use client"` portal/fixed backdrop at `z-0`, DPR clamped, visibility/offscreen gated, reduced-motion static render).
  - Modify `src/app/page.tsx` (mount `<RiverOfIntelligenceCanvas />` inside page wrapper, set `<main className="relative z-10">`).
  - Modify marketing sections (`hero-section.tsx`, `how-it-works-section.tsx`, `adaptive-intelligence-section.tsx`, `workspace-showcase-section.tsx`, `academy-section.tsx`, `playground-section.tsx`, `device-showcase-section.tsx`, `pricing-section.tsx`, `final-cta-section.tsx`) to expose `data-river-stage` anchors and harmonize alternating solid backgrounds into translucent surface layers so the river reads cleanly beneath.
- **Verification Gate:** Dev console warning audit (`0` hook/hydration errors) + `npm test` + `npm run build`.

### Phase 3 — Visual & Narrative Calibration (Hero -> Pricing Choreography)
**Scope:** Calibrate spline alignment visually against real DOM landmarks (`STEP 01`–`STEP 04` column centers, `AdaptiveIntelligence` card convergence, `Playground` reactive pocket, `Pricing` whisper-quiet band, and `FinalCta` fade-out) and retire duplicated static `<svg>` ribbons.
- **Files Modified:**
  - Remove legacy standalone decorative `<svg>` ribbons in `HeroSection` & `HowItWorksSection` once the live River layer passes visual comparison.
  - Fine-tune Dark & Light sprite opacity curves inside `river-theme-atlas.ts` and `globals.css`.
- **Visual Iteration Loop:** Capture Dark & Light full-page & per-section Playwright screenshots across `1440px`, `1024px`, `768px`, `390px`, `360px` and iterate until seamless continuity is confirmed.

### Phase 4 — Interactive Synergy & Reduced-Motion Hardening
**Scope:** Add restrained visual responses tying interactive user actions into nearby river currents (optional Hero stage pulse, `HowItWorks` Execute ripple, `AdaptiveIntelligence` scope toggle dim/brighten, `Playground` save sparkle), plus strict `prefers-reduced-motion` static parity tests.
- **Files Modified:** Light custom-event bridge (`nexora:river-pulse` dispatch) keeping components decoupled without shared context re-renders.

### Phase 5 — Full Responsive, Performance & E2E Sign-Off
**Scope:** Extend Playwright (`e2e/landing.spec.ts`) and Vitest (`src/tests/`), profile real scroll performance in Chrome DevTools / Playwright, inspect every screenshot, and finalize verification.
- **Verification Gate:**
  - `npm run lint` (`0` errors)
  - `npm run typecheck` (`0` errors)
  - `npm test` (100% Vitest pass)
  - `npm run build` (clean static/SSR production build)
  - `npm run test:e2e` (all 7 viewports `1440..360px` zero overflow, Dark & Light, interactive Search/Theme/Playground/HowItWorks, reduced motion).

---

## 3. Approval Gate Checklist

Before starting Phase 1 implementation, confirm approval of:
1. Reusing **`motion@15.0.2` (`useScroll`, `useVelocity`, `useSpring`) + Canvas 2D (offscreen sprite cache)** with **zero new animation, WebGL, or GSAP dependencies**.
2. Replacing the disconnected static SVG ribbons in `HeroSection` and `HowItWorksSection` with the continuous viewport-culled Canvas 2D river (keeping crisp SVG only for `HowItWorks` structural node lines and reduced-motion static fallback).
3. Allowing subtle translucency adjustments on middle section backgrounds (`#adaptive-intelligence` through `#pricing`) so the river remains visible behind cards without compromising `Pricing` or body-text contrast.
