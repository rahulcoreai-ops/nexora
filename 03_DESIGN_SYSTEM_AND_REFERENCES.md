# 03 — Design System, Motion Language & References

## Visual direction
**Obsidian / Ivory / Muted Chartreuse.** Calm, premium, intelligent productivity product—not gaming, crypto or generic neon AI.

Strict exclusions: purple/violet/pink/blue brand gradients or glows; decorative glowing orb; glass on every card; emoji icons; fabricated metrics, testimonials or ratings.

## Colour tokens

### Dark
| Token | Hex |
|---|---|
| background | `#0B0D0C` |
| background-secondary | `#101411` |
| surface | `#141816` |
| surface-elevated | `#252B27` |
| text-primary | `#F3F5F2` |
| text-secondary | `#A5ADA7` |
| border | `#2B332E` |
| accent | `#C7F36B` |
| accent-hover | `#D5F995` |

### Light
| Token | Hex |
|---|---|
| background | `#F6F7F3` |
| background-secondary | `#F0F2ED` |
| surface | `#FFFFFF` |
| surface-elevated | `#ECEFE8` |
| text-primary | `#171B17` |
| text-secondary | `#59635B` |
| border | `#DCE2D8` |
| accent | `#526B2D` |
| accent-hover | `#405522` |

Use accent selectively for primary CTA, selected states, progress and focus. Use semantic colours for error/warning. Check WCAG contrast; do not rely on colour alone.

## Typography and layout
Suggested fonts: Geist Sans or Manrope for headings; Inter or Geist Sans for body; Geist Mono for technical labels. Verify licensing, language support and loading strategy.

Use a bounded content width around 1200–1280px, consistent spacing scale, readable line lengths, responsive typography and stable font loading.

## Landing page structure
1. Navigation
2. Hero with real product preview
3. Interactive “how it works”
4. Adaptive Intelligence
5. AI Workspace
6. Prompt Engineering Academy
7. Prompt Playground
8. Connected ecosystem
9. Free Explorer vs AI Plus
10. Final CTA and footer

Hero copy direction:
**Work with AI. Grow with AI.**
“An adaptive AI workspace that understands your goals, improves your prompts and helps you learn, create and build faster.”
Primary CTA: Start for Free. Secondary: Explore the Platform / Watch Demo.

Use believable product UI, not decorative artwork. Mark mock data as illustrative; do not invent real traction claims.

## Responsive breakpoints to audit
1440, 1280, 1024, 768, 430, 390 and 360px.
Desktop: 12-column layout and balanced hero.
Tablet: reflow navigation and hero.
Mobile: compact header/menu, single-column hero, accessible CTAs, simplified readable product preview, no horizontal overflow and reduced heavy effects.

## Liquid Glass
Use selectively for navigation/toolbar, contextual prompt controls, theme switcher, popovers and a few preview surfaces. Avoid stacked transparent layers, low-contrast text and huge blur radii.

Web implementation should progressively enhance a readable base surface with subtle border/highlight and `backdrop-filter` where supported. Provide fallback and reduced-transparency consideration. Apple's guidance is a design/material reference, not a web CSS specification.

## Motion
Motion communicates state, hierarchy, continuity, progress and feedback.
- Hero: restrained text reveal and product-preview entrance.
- Navigation: compact on scroll, clear active state.
- Buttons: short hover/press feedback.
- Prompt demo: progressive requirement discovery.
- Tabs: shared indicator.
- Academy: progress transitions.
- Modal: short fade/scale.

Prefer transform/opacity. Respect `prefers-reduced-motion`. CSS for simple transitions; Motion for React for component gestures/layout; GSAP ScrollTrigger only for a few complex scroll narratives. Avoid scroll-jacking and avoid two engines animating the same element/property.

## Animated icons
Use one consistent family. Verify `@animateicons/react` package, API, peer dependencies and license before use. If unsuitable, select one alternative such as `react-useanimations` or custom SVG. Do not install several icon libraries without need. No emoji icons.

## Reference library (study patterns; do not copy)
### Motion / UI
- Motion+ — https://motion.dev/plus
- MotionSite — https://motionsite.ai/
- Dribbble UI Animation — https://dribbble.com/tags/ui-animation
- Jitter UI Elements — https://jitter.video/templates/ui-elements/
- Awwwards Animation — https://www.awwwards.com/awwwards/collections/animation/
- 60fps — https://60fps.design/
- Animate UI — https://animate-ui.com/
- useAnimations — https://useanimations.com/
- UI Motion — https://uimotion.fyi/
- Moonb UI Animation — https://www.moonb.io/blog/ui-animation
- Motionboard — https://motionboard.app/ui-animation/

### Glass / platform
- Liquid Glass Design — https://liquidglassdesign.com/
- Apple Liquid Glass — https://developer.apple.com/documentation/technologyoverviews/liquid-glass
- 21st.dev Liquid Glass — https://21st.dev/community/components/explore/liquid-glass-ui-components
- Apple UIColor — https://developer.apple.com/documentation/uikit/uicolor

### Colour
- Coolors — https://coolors.co/

## Review checklist
- [ ] No purple/violet/pink/blue brand accent.
- [ ] Dark and Light themes both designed.
- [ ] Text contrast checked.
- [ ] Product preview legible.
- [ ] Mobile intentional at 360px.
- [ ] Glass selective with fallback.
- [ ] Motion purposeful and reduced-motion aware.
- [ ] No fake metrics or testimonials.
