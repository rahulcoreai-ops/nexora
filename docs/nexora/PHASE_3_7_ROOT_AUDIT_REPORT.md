# NEXORA — Phase 3.7 Root Audit Report
## Adaptive Intelligence, AI Workspace & River of Intelligence

**Project:** `/Users/apple/Desktop/NEXORA/`  
**Baseline Commit:** `07c2de3` (checked against production build `next build && next start` + Chromium headless/headed telemetry)  
**Skills Applied:** `ui-ux-pro-max`, `ui-skills-root`, `improve-ui`, `improve-animations` (`AUDIT.md`), `cloudai-x/threejs-react-three-fiber`, `mengto/light-threejs-backgrounds`, `mengto/optimize-threejs-games`, `mengto/add-mouse-driven-orbit`, `iart-ai/micro-interaction`

---

## 1. Exact Section & Engine Component Locations

| Domain | Verified Source Files |
| --- | --- |
| **Landing Page Order** | `src/app/page.tsx` (`RiverRenderer` -> `NavigationMenu` -> `<main>`: `HeroSection` `#top`, `HowItWorksSection`, `AdaptiveIntelligenceSection` `#adaptive-intelligence`, `WorkspaceShowcaseSection` `#workspace`, `AcademySection`, `PlaygroundSection`, `DeviceShowcaseSection`, `PricingSection`, `FinalCtaSection`) |
| **Adaptive Intelligence** | `src/components/marketing/adaptive-intelligence-section.tsx` (`data-river-stage="convergence"`), `src/components/marketing/adaptive-intelligence-visual.tsx` (used in `WorkspacePreview` inside Hero) |
| **AI Workspace** | `src/components/marketing/workspace-showcase-section.tsx` (`data-river-stage="application"`), `src/components/marketing/workspace-showcase-app.tsx`, `src/components/marketing/workspace-showcase-data.ts` |
| **River 3D & Fallback** | `src/components/river/river-provider.tsx`, `src/components/river/river-renderer.tsx`, `src/components/river/river-fallback.tsx`, `src/components/river/river-loading-controller.ts`, `src/components/river/river-motion-controller.ts`, `src/components/river/river-motion-state.ts`, `src/components/river/river-spline.ts`, `src/components/river/river-stage-config.ts`, `src/components/river/river-section-config.ts`, `src/components/river/r3f/river-canvas-3d.tsx`, `src/components/river/r3f/river-scene-3d.tsx`, `src/components/river/r3f/river-camera-3d.tsx`, `src/components/river/r3f/river-particles-3d.tsx`, `src/components/river/r3f/river-globe-geometry.ts`, `src/components/river/r3f/river-shaders.ts`, `src/components/river/r3f/river-gpu-resources.ts`, `src/components/river/r3f/river-wake-3d.ts` |
| **Styling & Tokens** | `src/app/globals.css`, `src/styles/tokens.css`, `src/components/ui/glass-surface.tsx` |
| **Test Suites** | `src/tests/components.test.tsx`, `src/tests/river-engine.test.tsx`, `src/tests/river-globe-morph.test.tsx`, `e2e/landing.spec.ts` |

*(Note: `liquid-wave-physics.ts` and `liquid-wave-system.tsx` do not exist in this repository; all background flow runs on the shared R3F `THREE.Points` + GLSL architecture.)*

---

## 2. Adaptive Intelligence vs AI Workspace Audit

1. **Structural Distinction (`AdaptiveIntelligenceSection` vs `WorkspaceShowcaseSection`):**
   - `AdaptiveIntelligenceSection` (`#adaptive-intelligence`) focuses on memory control (`Conversation context`, `Project-specific memory`, `User preferences`, `Feedback and corrections`, plus `Pause This Scope` / `Restore This Scope` triggering `dispatchRiverPulse("convergence", 0.78)`).
   - **Gaps:** Visually, in Light theme (`desk-adaptive.png`), the converging central River stream passes directly behind the left paragraph text and subtitle (`x ≈ 0.35–0.52`), softening text crispness, and the inspector card could make memory isolation boundaries, provenance, and explicit revoke/clear-session guarantees even clearer without mimicking a workspace prompt composer.
2. **AI Workspace Simulation (`workspace-showcase-app.tsx` & `workspace-showcase-section.tsx`):**
   - Visually matches the reference screenshot (`desk-workspace.png`), **but fails Part 4 & Part 5 interactivity requirements:**
     - **Dead / Decorative Controls:** Header `Share` and `More` icon buttons and composer `Attach` and `Tools` buttons have no click handlers or interactive states.
     - **Missing Work Scopes:** Uses 4 generic shortcuts (`Build a web app`, `Analyze a document`, `Create content`, `Plan a project`) instead of interactive Work Scopes (`Web App`, `Study`, `Productivity`, `Creative`) driving tailored discovery/coach/output state.
     - **Missing 4-Stage Requirement Discovery Execution Flow:** Clicking Send immediately swaps text without stepping visibly through `Understanding your goal` -> `Identifying requirements` -> `Structuring the prompt` -> `Preparing your workflow`.
     - **Incomplete Prompt Coach Analysis:** Does not dynamically surface the 6 required coach outputs per scenario/goal (`Goal interpretation`, `Audience identification`, `Missing requirement identification`, `Constraints`, `Output format`, `Improved prompt structure`).
     - **Missing Core Simulation Controls:** Improved prompt is read-only static bullets (`not editable`), lacks a direct **Copy Improved Prompt** button with confirmation, lacks a **Reset Demo** action, lacks an empty/invalid goal validation error message near the field, and lacks a structured **Simulated Output / Workflow Preview** clearly labeled as a local simulation.
     - **Touch Target Gaps:** Compact icon buttons (`h-7 w-7` = `28×28px`, sidebar/chip buttons `< 44px` height) fall short of `ui-ux-pro-max` touch/pointer comfort targets (`>= 44px` interactive height or hit area on touch).

---

## 3. River Stalling, Frame Pacing & Pointer Root Causes (Browser Evidence)

Reproduced in headed Chromium against `next build && next start` (`task-1617`, `task-1644`):

| Observation (Headed Chrome `1440×900` & `390×844`) | Verified Code Root Cause |
| --- | --- |
| **Desktop load -> scroll frame spike (`max: 383.3 ms`, `avg: 42.08 ms` at `y = 900`)** right as `MORPHING_TO_RIVER` triggers (`5277 ms -> 6328 ms`), while `y = 0, 1800, 2600, 3200` run at `60 fps` (`avg: 16.66 ms`) | During `uMorphProgress <= 0.001` (`river-shaders.ts:100`), GPU executes a fast-path skipping the 4 `sampleLutRow` fetches and the 10-tap `uWakePos` loop. Crossing `0.001` (`morph`) simultaneously activates the full fragment/vertex River path + compositing behind `.nx-workflow-card` / `.nx-glass` (`backdrop-filter: blur(...)`) at `dpr = 1.5` (`6400` particles), creating a single heavy shader/compositing transition frame. Also, `deferThreeLoad` + R3F initialization did not reach `GLOBE_FORMING` until `3437 ms` (`GL` init + chunk timing). |
| **Apparent River "stall" when reading or hovering (`READING_IDLE` / `EXTENDED_IDLE`)** | `river-motion-state.ts:28-31` sets `readingSpeedFactor: 0.17` and `extendedSpeedFactor: 0.06` (`6%` speed after `9.5s`). Combined with `river-particles-3d.tsx:196` (`0.0135 * rate * safeDt`), idle drift drops to `~0.00081/s` (~`5.8 px/s`, `< 0.1 px/frame`), and `simTimeSec` (`river-motion-state.ts`) also scales down to `0.06x`, freezing internal spline waves (`waveA`, `waveB`), sparks, and eddies so the background looks completely stalled. |
| **Pointer wake / mouse interaction feels absent** | 1) `river-shaders.ts:100` fast-path ignores `uWakePos`/`pointerNdc` during Globe stages, so hovering the Hero Globe gives zero tactile feedback. 2) `river-motion-controller.ts:305-315` gates `pointermove` strictly on `snap.pointerFine` (ignoring hybrid devices where `e.pointerType === "mouse"` despite coarse primary query) and omits `document` `mouseleave` / `pointercancel` resets. 3) `river-shaders.ts:301-312` caps River wake at `0.32` world units (`~22-35 px`) with modest `0.16` push and zero hover shimmer boost. |
| **Mobile (`390×844`) River looks thin/disconnected (`mob-hero-river.png`, `mob-workspace.png`) vs Desktop** | 1) `river-shaders.ts:210-231` multiplies `localHalfWidthNorm` (`0.048`) by `spreadRatio: 0.18` on Core particles (`65%` of total), compressing the primary trunk to `~0.0086` norm (`~3.3 px`!). 2) Stacked mobile sections stretch `docHeight` (~`11,500 px`), shrinking `viewSpanNorm` to `~0.073` so only ~200 of `2850` particles land inside the viewport at once before `keepThresh` culling (`~100` sparse dots visible in `mob-workspace.png`). 3) Mobile Globe (`mob-hero-globe.png`, `centerWorldX: 1.24, radiusWorld: 0.80`) clips slightly close to the Hero headline `"AI."` text on Light mode. |

---

## 4. Minimal Focused Remediation Plan

1. **Differentiate `AdaptiveIntelligenceSection`:** Add clear left-column editorial scrim/calm contrast lane over the convergence funnel, sharpen scope provenance metadata + explicit `Clear Session / Revoke Scope` toggle semantics so its purpose ("How NEXORA remembers & isolates context transparently") contrasts crisply with the interactive AI Workspace below.
2. **Turn `WorkspaceShowcaseApp` into a Complete Interactive Simulation (`>= 44px` touch targets):**
   - Add **Work Scopes** (`Web App`, `Study`, `Productivity`, `Creative`) alongside Project switching and Context toggle.
   - Make `Attach`, `Tools`, `Share`, `More`, Sidebar tabs (`AI Workspace`, `Projects`, `Playground`, `Academy`, `Memory`, `Settings`), and `+ New Project` functional with accessible popovers/panels.
   - Implement **4-Stage Requirement Discovery** progression (`Understanding your goal` -> `Identifying requirements` -> `Structuring the prompt` -> `Preparing your workflow`) with live loading/status announcement, empty-input inline validation, deterministic **Prompt Coach** 6-part breakdown, **editable** Improved Prompt, **Compare** view, **Copy** feedback, **Regenerate/Iterate**, **Simulated Workflow Output Preview** (clearly marked local demo), and **Reset Demo**.
3. **Fix River Stalling, Pointer Wake & Mobile Cohesion:**
   - Tune `READING_IDLE` (`~0.38`) & `EXTENDED_IDLE` (`~0.24`) ambient drift + keep base internal harmonic time moving smoothly (with decoupled scroll velocity boost) so particles never freeze visually while scrolling stops, keeping `RiverEngine` state-machine contracts intact.
   - Add smooth `uWakePos` & hover orbit bend during Globe stages AND enhance River pointer wake displacement/shimmer cleanly within safe layout bounds; track `e.pointerType === "mouse" || snap.pointerFine` with `pointercancel` + `document.mouseleave` decay; add gentle tap pulse on touch without blocking scroll or taps.
   - Pre-warm shader uniform paths / optimize mobile & desktop particle ribbon width (`spreadRatio` / `localHalfWidthNorm` on mobile >= `0.075` so mobile Core forms a graceful S-curved braided stream, never a dotted vertical wire), keep mobile Hero Globe framed cleanly right/top away from `"Work with AI."` type, and boost viewport-compensated mobile particle size/visibility without hurting 60fps.
