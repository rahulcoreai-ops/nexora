# NEXORA Phase 17 — Root-Cause Audit

## 1. Investigation Scope
Audited the full homepage rendering, hydration, and scroll-reveal pipeline:
- `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`
- `src/components/motion/reveal.tsx` (`MotionReveal`)
- `src/components/marketing/how-it-works-section.tsx`, `how-it-works-cards.tsx`
- `src/components/marketing/adaptive-intelligence-section.tsx`
- `src/components/marketing/workspace-showcase-section.tsx`, `workspace-showcase-app.tsx`
- `src/components/marketing/academy-section.tsx`
- `src/components/marketing/playground-section.tsx`
- `src/components/marketing/pricing-section.tsx`
- `src/components/marketing/final-cta-section.tsx`, `ecosystem-showcase.tsx`, `site-footer.tsx`

## 2. Confirmed Root Causes
1. **Invisible SSR / Initial State (`opacity: 0`):**
   - `MotionReveal` (`src/components/motion/reveal.tsx`) rendered `<motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} ...>` on every below-Hero section.
   - `how-it-works-cards.tsx` similarly rendered `<motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} ...>` with `delay: index * 0.06`.
   - As a result, SSR HTML and initial client paint rendered below-Hero sections at `opacity: 0.001` (invisible), making visibility dependent on JS `whileInView` firing.
2. **Late `IntersectionObserver` Trigger (`amount: 0.15`, zero `rootMargin`):**
   - `MotionReveal` and `HowItWorksCard` both configured `viewport={{ once: true, amount: 0.15 }}` without a positive `rootMargin`.
   - On tall sections (800px–1800px across desktop and mobile), `amount: 0.15` forces the user to scroll 120px–270px *past* the top edge of the section before the opacity transition even begins.
3. **Baseline Measurements (`phase17-measure.mjs` on `next start`, 1440×900):**
   - Hero `#hero-heading` opacity at `domcontentloaded`: `1` (`248 ms`).
   - Initial `motionOpacity` of `#how-it-works` through `#get-started`: `0.001`.
   - `#how-it-works` opacity when scrolled `60px` into the viewport: **`0.001` (still invisible)**.
   - Time to full visibility after scrolling deep into `#how-it-works`: `336 ms`.
4. **Intermittent E2E Test 18 (`workspace-showcase-app` `data-demo-status="idle"`):**
   - In `workspace-showcase-app.tsx`, `IntersectionObserver` required `intersectionRatio >= 0.12 || intersectionRect.height >= 140`.
   - Because `workspace.scrollIntoViewIfNeeded()` only scrolls the outer `<section id="workspace">` padding into view, `workspace-showcase-app` could sit at `< 140px` intersection height, leaving `data-demo-status="idle"`.

## 3. Proposed Corrections
1. **Progressive-Enhancement `MotionReveal` (`src/components/motion/reveal.tsx`):**
   - Default SSR / pre-JS state is visible (`opacity: 1`).
   - On client mount (when `!prefersReducedMotion && !immediate`), only sections genuinely below the activation zone (`rect.top > window.innerHeight + 120`) prepare a subtle reveal (`opacity: 0, y: 16, scale: 0.985`) and trigger immediately via `IntersectionObserver({ rootMargin: "0px 0px 120px 0px", threshold: 0.01 })` **120px before** entering the viewport (`480–520 ms`, `cubic-bezier(0.22, 1, 0.36, 1)`), disconnecting once revealed.
2. **Align `HowItWorksCard` (`src/components/marketing/how-it-works-cards.tsx`):**
   - Switch to progressive-enhancement / `rootMargin: "0px 0px 120px 0px"`, `threshold: 0.01`, `once: true`, and restrained stagger (`0.04s` max) so cards never stall invisible when approaching the viewport.
3. **Include `FinalCtaSection` & `SiteFooter` cleanly** without hiding content on SSR.
4. **Stabilize `workspace-showcase-app.tsx` observer threshold** (`0.05` / `80px`, matching `AcademySection`) and scroll `wsApp` into view in Test 18/19 so the demo lifecycle is deterministic.
