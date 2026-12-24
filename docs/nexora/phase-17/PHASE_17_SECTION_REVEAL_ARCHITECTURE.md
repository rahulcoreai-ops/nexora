# NEXORA Phase 17 — Section Reveal Architecture

## 1. Progressive-Enhancement `MotionReveal` (`src/components/motion/reveal.tsx`)
Replaced the previous `initial={{ opacity: 0, y: 12 }}` + `whileInView` + `viewport={{ once: true, amount: 0.15 }}` implementation with a progressive-enhancement reveal controller:
- **SSR & Pre-Hydration Default:** `phase` initializes to `"visible"` (`animate={{ opacity: 1, y: 0, scale: 1 }}`, `initial={false}`), guaranteeing zero `opacity: 0` traps in SSR HTML or JS-disabled browsers.
- **Client Activation Zone Check:** On mount (`useEffect`), if `!prefersReducedMotion && !immediate`:
  - Elements already within `window.innerHeight + 120px` stay `"visible"` with zero flash.
  - Elements strictly below `window.innerHeight + 120px` enter `"pending"` (`opacity: 0`, `y: 16`, `scale: 0.985`, `transition: { duration: 0 }`) and are observed via a single `IntersectionObserver` (`rootMargin: "0px 0px 120px 0px"`, `threshold: 0.01`).
  - When `entry.isIntersecting` fires (**120px before** entering the viewport), `phase` transitions to `"revealed"` (`opacity: 1, y: 0, scale: 1`, `duration: 0.52s`, `cubic-bezier(0.22, 1, 0.36, 1)`) and `io.disconnect()` runs immediately (`once: true`).

## 2. Unified Section Coverage
All below-Hero sections now share `MotionReveal`:
- `HowItWorksSection` + `HowItWorksCard` / `StepCardShell` (`src/components/marketing/how-it-works-cards.tsx`)
- `AdaptiveIntelligenceSection`
- `WorkspaceShowcaseSection`
- `AcademySection` (preserving the independent 6-card shuffle)
- `PlaygroundSection`
- `PricingSection`
- `DeviceShowcaseSection`
- `FinalCtaSection` (`src/components/marketing/final-cta-section.tsx`)
- `SiteFooter` (`src/components/marketing/site-footer.tsx`)

`HeroSection` continues to pass `immediate` so the Hero is always immediately rendered without observer overhead.
