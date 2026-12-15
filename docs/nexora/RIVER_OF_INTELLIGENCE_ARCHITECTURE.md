# River of Intelligence — System Architecture Blueprint

**Project:** NEXORA — Adaptive AI Workspace & Prompt Engineering Academy  
**Phase:** Phase 0 — Root Audit & Motion Design Blueprint (Planning Only)  
**Target Stack:** Next.js `16.5.1` (App Router) · React `19.3.1` · TypeScript `6.0.3` · Tailwind CSS `4.3.5` · `motion` (`15.0.2`) · `@animateicons/react` (`0.13.1`) · `next-themes` (`0.4.6`)

---

## 1. Existing Implementation Audit

Inspection of the current NEXORA workspace confirms the following structure and styling foundations:

### 1.1 Active Landing Page Composition (`src/app/page.tsx`)
All sections mount sequentially inside a `min-h-dvh bg-nx-bg text-nx-text-primary` shell:
1. `NavigationMenu` (`src/components/layout/navigation-menu.tsx`) + Portal-mounted `WorkspaceSearchDialog` (`src/components/layout/workspace-search-dialog.tsx`) + `ThemeToggle` (`src/components/theme/theme-toggle.tsx`)
2. `HeroSection` (`#top`, `src/components/marketing/hero-section.tsx`) + `NexoraWorkspacePreview` (`workspace-preview.tsx`) + `AdaptiveIntelligenceVisual` (`adaptive-intelligence-visual.tsx`) + `useHeroSimulation` (`hero-simulation.ts`)
3. `HowItWorksSection` (`#how-it-works`, `src/components/marketing/how-it-works-section.tsx`) + `HowItWorksCards` (`how-it-works-cards.tsx`)
4. `AdaptiveIntelligenceSection` (`#adaptive-intelligence`, `src/components/marketing/adaptive-intelligence-section.tsx`)
5. `WorkspaceShowcaseSection` (`#workspace`, `src/components/marketing/workspace-showcase-section.tsx`)
6. `AcademySection` (`#academy`, `src/components/marketing/academy-section.tsx`)
7. `PlaygroundSection` (`#playground`, `src/components/marketing/playground-section.tsx`)
8. `DeviceShowcaseSection` (`#devices`, `src/components/marketing/device-showcase-section.tsx`)
9. `PricingSection` (`#pricing`, `src/components/marketing/pricing-section.tsx`)
10. `FinalCtaSection` (`#get-started`, `src/components/marketing/final-cta-section.tsx`)
11. `SiteFooter` (`src/components/marketing/site-footer.tsx`)

### 1.2 Existing Decorative Backgrounds, SVGs, Glass & Motion Layers
| Layer / Utility | Location | Current Behaviour |
|---|---|---|
| Theme & Glass Tokens | `src/styles/tokens.css` | Defines Dark (`#0B0D0C` / `#101411` / `#141816` / `#252B27` / `#C7F36B`) and Light (`#F6F7F3` / `#F0F2ED` / `#FFFFFF` / `#ECEFE8` / `#526B2D`) CSS custom properties plus Liquid Glass surface tokens. |
| Global Surface & Stage CSS | `src/app/globals.css` | Implements `.nx-glass-nav`, `.nx-glass-shell`, `.nx-glass-panel`, `.nx-glass-pill`, `.nx-hero-stage`, `.nx-perspective-stage`, `.nx-tilt-3d`, `.nx-workflow-stage`, `.nx-workflow-card`, `.nx-caret`, and `AdaptiveIntelligenceVisual` keyframes (`nx-float-back/mid/front`, `nx-glass-sweep`). |
| Hero Decorative Layer | `src/components/marketing/hero-section.tsx` (lines 37–72, 177–184) | Full-bleed static inline `<svg>` with 3 chartreuse bezier ribbons (`#nx-ribbon-a`, `#nx-ribbon-b`) + `.nx-hero-stage` radial glows + workspace floor `blur-xl` contact glow. |
| How NEXORA Works Decorative Layer | `src/components/marketing/how-it-works-section.tsx` (lines 16–63) | Independent bottom-edge `<svg>` (`#nx-wf-ribbon-main`, `#nx-wf-ribbon-glow`, `#nx-wf-ribbon-fill`) + `.nx-workflow-stage` radial glows + `desktop-workflow-progress-line` (4 connected nodes). |
| Device Showcase & Final CTA Backgrounds | `device-showcase-section.tsx` (lines 90, 112, 134), `final-cta-section.tsx` (line 18) | Reuse `.nx-hero-stage` as static background panels inside 3 device frames and 1 CTA card. |
| Reveal Animation Wrapper | `src/components/motion/reveal.tsx` | Wraps each section in `motion.div` (`initial={{ opacity: 0, y: 12 }}`, `whileInView={{ opacity: 1, y: 0 }}`) inside `MotionConfig reducedMotion="user"`. |

---

## 2. Current Visual & Architectural Problems

1. **Fragmented Ribbon Language & Duplicated Stage Backgrounds:**  
   `HeroSection` and `HowItWorksSection` render two completely separate static SVG ribbon overlays that start and terminate abruptly at each section's `border-b border-nx-border`. Meanwhile, `.nx-hero-stage` is duplicated across five containers (Hero, 3 Device wells, Final CTA), turning the page into isolated horizontal bands rather than one cohesive narrative canvas.
2. **Narrative Drop-Off Between Sections 03 and 08:**  
   After `HowItWorksSection`'s 4 connected cards, sections `#adaptive-intelligence` through `#pricing` sit on flat alternating fills (`bg-nx-bg` and `bg-nx-bg-secondary/60`) with generic `opacity/y` fades (`MotionReveal`) and zero shared flow motif expressing convergence, scoped routing, experimentation, or quiet pricing clarity.
3. **Underutilized Scroll Primitives:**  
   Although `motion@15.0.2` is already bundled (via `MotionConfig` and `Hero`/`HowItWorks` reveals), scroll-linked `MotionValue` primitives (`useScroll`, `useTransform`, `useSpring`, `useVelocity`) are not yet leveraged anywhere on the page.
4. **Strict Rendering Constraints:**  
   `03_DESIGN_SYSTEM_AND_REFERENCES.md` prohibits purple/violet/pink/blue accents, generic neon orbs, glass on every card, and heavy continuous canvas loops on mobile. Any new visual layer must complement—never compete with—`.nx-glass-*` surfaces or `ThemeToggle`'s instant radial portal overlay.

---

## 3. Technology Comparison & Recommendation

| Candidate | Strengths | Weaknesses / Overkill Risks | Decision |
|---|---|---|---|
| **Pure Inline SVG** | Crisp geometric paths, DOM-inspectable, SSR-friendly, great for hairline structural connectors (`HowItWorks` nodes). | Animating 100+ moving particles along curved flows via DOM SVG `<circle>` nodes triggers style/layout recalculations and high compositor cost. | **Secondary / Hybrid** (keep SVG only for crisp static fallback & structural card nodes). |
| **HTML5 Canvas 2D + Offscreen Sprite Cache** | Single DOM node (`<canvas>`), zero DOM layout thrash, deterministic `Float32Array`/object pool, pre-rendered glow sprite via `drawImage()` holds 60fps cleanly, crisp Light & Dark CSS-token sync, zero extra npm packages. | Requires imperative `rAF` lifecycle management and `devicePixelRatio` scaling discipline. | **RECOMMENDED Primary Particle Engine**. |
| **WebGL / Three.js / PIXI** | High raw particle capacity (`10k+` points) with custom fragment shaders. | Heavy bundle size (+new dependency), WebGL context limits (`MAX_WEBGL_CONTEXTS`), Playwright headless GPU variance, unnecessary for restrained `60–140` architectural stream particles. | **Rejected** (unjustified complexity & weight). |
| **Existing `motion` (`motion/react` `15.0.2`)** | Already installed (`package.json`), hardware-backed `useScroll` (`ScrollTimeline` when supported), `useVelocity`, `useSpring`, and `.get()` reads inside `rAF` without React re-renders. | Not a pixel renderer itself—pairs directly with Canvas 2D as the reactive scroll/spring telemetry driver. | **REUSE as Scroll & Interaction Driver**. |
| **GSAP + ScrollTrigger** | Powerful timeline pinning and scrubbing. | Adds an extra animation library alongside `motion/react`, violating `04_ENGINEERING_STANDARDS.md` (single animation engine policy) when no scroll-jacking/pinning is needed. | **Rejected** (not needed; `useScroll` covers every continuous progression cleanly). |

**Final Recommendation:**  
Implement **River of Intelligence** as a **Single Document-Spanning Hybrid Canvas 2D + `motion/react` `useScroll` Architecture**:
- **Scroll Driver:** `motion/react` (`useScroll`, `useSpring`, `useVelocity`, `useReducedMotion`) tracks normalized document progress and scroll velocity via `MotionValue.get()` with **zero React state updates per frame**.
- **Particle & Ribbon Renderer:** A single fixed, viewport-sized `<canvas aria-hidden="true">` (`pointer-events-none`) mounted inside a lightweight client controller (`RiverOfIntelligenceCanvas`) paints only the viewport slice (`scrollY .. scrollY + viewportHeight`) of the continuous normalized spline field, eliminating multi-canvas overhead and preventing GPU texture limits.
- **Static & Accessibility Fallback:** A clean reduced-motion static SVG/CSS path backdrop (or single-frame Canvas render) displays automatically when `prefers-reduced-motion: reduce` is active.

---

## 4. Proposed Component & File Architecture

```mermaid
flowchart TB
  Root[HomePage Server Component] --> Nav[NavigationMenu / Search / ThemeToggle]
  Root --> RiverLayer[RiverOfIntelligenceLayer Client Island]
  Root --> Sections[11 Marketing Sections with Landmark Attributes]

  RiverLayer --> Spine[river-spline.ts: Pure Bezier Spine & Section Field Math]
  RiverLayer --> Atlas[river-theme-atlas.ts: Offscreen Glow Sprite Cache per Theme]
  RiverLayer --> MotionHook[useScroll + useVelocity + useSpring from motion/react]
  Sections -->|data-river-stage / ResizeObserver| LandmarkMap[Normalized Section Y-Breakpoints]
  LandmarkMap --> Spine
  MotionHook -->|Imperative .get() in rAF| CanvasEngine[Canvas 2D Pool & Renderer]
  Atlas --> CanvasEngine
  Spine --> CanvasEngine
```

### 4.1 Planned Modules (`src/components/river/`)
1. `src/components/river/river-spline.ts` (Pure TypeScript, SSR-safe):
   - Defines section spine anchor presets (normalized X/Y waypoints matching Hero Source -> 4-branch How It Works -> Adaptive Convergence -> Workspace/Academy Pathways -> Playground Clusters -> Minimal Pricing Corridor -> Final CTA Horizon Fade).
   - Exports deterministic evaluation helpers: `sampleRiverSpine(yNorm, branchIndex, timeSec)`, `getSectionFieldProfile(yNorm, landmarks)`, and `computeAdaptiveFlowFactor(...)`. Unit-testable in Vitest with zero DOM dependency.
2. `src/components/river/river-theme-atlas.ts`:
   - Observes `data-theme` attribute changes (`MutationObserver` on `document.documentElement`) and reads real computed `--nx-accent`, `--nx-bg`, `--nx-text-primary` CSS tokens once per theme switch.
   - Pre-renders cached 32×32px / 48×48px offscreen radial glow sprites (`CanvasImageSource`) so runtime particle drawing uses only fast `drawImage()`.
3. `src/components/river/river-canvas.tsx` (`"use client"`):
   - Lazy-mounts cleanly after hydration (`useSyncExternalStore` or client mount), strictly respects `useReducedMotion()`, pauses automatically on `document.hidden` or offscreen footer, syncs section DOM landmarks via `ResizeObserver`, tracks pointer coordinates on fine-pointer desktops (`(hover: hover) and (pointer: fine)`), and executes a single capped object-pooled `requestAnimationFrame` loop reading `scrollY.get()` + `scrollVelocity.get()` imperatively.
4. `src/components/river/river-stage-config.ts`:
   - Typed configuration table mapping each `id` landmark (`#top`, `#how-it-works`, `#adaptive-intelligence`, `#workspace`, `#academy`, `#playground`, `#devices`, `#pricing`, `#get-started`) to exact stream width, branch count (`1 -> 4 -> 1`), alpha multiplier (`0.08..0.75`), speed multiplier, and pointer responsiveness.

### 4.2 Expected Touchpoints in Existing Files (Phase 1+ Only — Untouched in Phase 0)
- `src/app/page.tsx`: Mount `<RiverOfIntelligenceCanvas />` inside the `<div className="relative min-h-dvh ...">` wrapper beneath sections (`z-0`), elevating `<main>` content layer (`relative z-10`) cleanly above the river canvas while keeping background bands translucent (`bg-nx-bg/85` / `bg-nx-bg-secondary/65`) where the river flows through.
- `src/components/marketing/hero-section.tsx` & `how-it-works-section.tsx`: Gradually phase out disconnected static decorative SVG ribbons in favor of landmark attributes (`data-river-stage="source"`, `data-river-stage="distribution"`, etc.) and preserve the crisp `desktop-workflow-progress-line` nodes in `HowItWorks` so physical cards lock cleanly to the 4 river channels.
- `src/styles/tokens.css` / `src/app/globals.css`: Soften opaque section dividers where needed so the continuous river passes seamlessly underneath cards without fighting frosted Liquid Glass legibility.

---

## 5. Risks & Rollback Plan

| Risk | Likelihood | Impact | Mitigation & Rollback |
|---|---|---|---|
| **Glass Blur + Canvas Overdraw Drops FPS on Mobile/HiDPI** | Medium | High | Cap particle count (`<= 42` on `< 768px`, `<= 120` desktop), clamp DPR to `<= 1.5`, use offscreen sprite stamps instead of `shadowBlur`, pause `rAF` cleanly on scroll end or reduced motion. |
| **Section Background Opacity Hides River or Reduces Text Contrast** | Medium | High | Use intentional semi-transparent section veneers only along river channels, keep `Pricing` near-zero alpha (`<= 0.08`), and verify contrast ratios in Playwright screenshots across Dark & Light. |
| **SSR / Hydration Mismatch or React Hook Warning** | Low | High | Render `<canvas>` strictly in a zero-SSR-diff client wrapper (`aria-hidden="true"`), never touch `window` during SSR render, keep hook dependency arrays fixed and primitive. |
| **Theme Switch Interferes with Canvas Colors** | Low | Medium | Keep `.nx-theme-overlay` at `z-[9999]` above both canvas and content; `MutationObserver` on `data-theme` rebuilds offscreen sprites cleanly in `< 2ms` with zero DOM flicker. |
| **Instant Rollback Requirement** | Low | Low | Gate `<RiverOfIntelligenceCanvas />` cleanly as a single isolated mount inside `src/app/page.tsx`. Removing/disabling that single component + keeping existing static fallbacks restores the exact Phase 6.6 page immediately with zero structural fallout. |
