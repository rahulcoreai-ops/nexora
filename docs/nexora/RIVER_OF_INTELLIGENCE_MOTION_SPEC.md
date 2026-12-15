# River of Intelligence — Motion & Storytelling Specification

**Phase:** Phase 0 Blueprint  
**Narrative Engine:** Continuous Particle & Luminous Current System (`Canvas 2D` + `motion/react` `useScroll` / `useSpring` / `useVelocity`)

---

## 1. Narrative Arc: The Seven-Act Continuous Current

Rather than repeating standalone decorative SVG curves or orb glows inside individual sections, **River of Intelligence** visualizes user intent entering the NEXORA workspace as raw energy and evolving into structured, intentional clarity:

```mermaid
flowchart LR
  S1["01 Hero: The Source<br/>1 broad organic stream"] --> S2["02 How NEXORA Works: Distribution<br/>Splits into 4 aligned card streams"]
  S2 --> S3["03 Adaptive Intelligence: Convergence<br/>Recombines into scoped, user-controlled flow"]
  S3 --> S4["04 Workspace, Academy & Devices: Application<br/>Routes along twin functional pathways"]
  S4 --> S5["05 Playground: Experimentation<br/>Reactive local clusters responding to cursor & variants"]
  S5 --> S6["06 Pricing: Clarity<br/>Drops to whisper-quiet laminar hairline"]
  S6 --> S7["07 Final CTA & Footer: Continuation<br/>Soft horizon convergence & fade to Obsidian/Ivory"]
```

---

## 2. Exact Section-by-Section Transition Mapping

Because section heights vary across viewports (`360px` stacked mobile vs `1440px` multi-column desktop), breakpoints MUST NOT rely on hardcoded pixel offsets. Instead, `ResizeObserver` measures `[data-river-stage]` DOM anchors into normalized vertical progress boundaries `yNorm ∈ [0, 1]`.

| Act | Target Sections | Flow Shape & Channel Count | Particle Count Share (Desktop / Tablet / Mobile) | Alpha & Luminance (Dark / Light) | Velocity & Motion Spec |
|---|---|---|---|---|---|
| **01 · The Source** | `HeroSection` (`#top`) | Enters from upper-right margin behind headline, sweeps diagonally down behind the tilted 3D `.nx-glass-shell` workspace frame as 1 wide organic current + 2 soft current trails. | `100%` baseline (~40–50 active in viewport) | Dark: `#C7F36B` core + soft glow (`0.35–0.65` alpha) · Light: `#526B2D` refined translucent sage (`0.18–0.32`) | Laminar downward/diagonal flow (`0.55x–0.85x` speed). Responds gently to Hero workspace `phase` (`structuring` triggers subtle luminance swell). |
| **02 · Distribution** | `HowItWorksSection` (`#how-it-works`) | Current reaches the horizontal progress bar zone above the cards and **bifurcates smoothly into 4 parallel card-aligned streams**, passing vertically behind `STEP 01` → `STEP 04` columns before exiting their lower glass rims. On `< 768px` mobile, streams merge into **1 center vertical spine** matching `<MobileTimelineConnector />`. | Tightly bundled along 4 tracks (~44–56 total) | Brightens slightly along lower glass rims (`0.42–0.70` Dark / `0.22–0.36` Light) | Steady rhythmic cadence. Clicking Card 04 `Execute (Demo)` emits a clean downward pulse along Stream 04 toward Section 03. |
| **03 · Convergence** | `AdaptiveIntelligenceSection` (`#adaptive-intelligence`) | The 4 distributed channels smoothly **converge back inward** toward the interactive Memory Control Inspector panel (`col-span-7`), wrapping its perimeter cleanly without crossing over stored sample text. | Converged tight ribbon (~30–40) | Soft controlled luminance (`0.28–0.50` Dark / `0.15–0.26` Light) | Smooth damping toward center spine. Switching Memory Scope or clicking `"Pause This Scope"` briefly dims/calms particles in that band, reinforcing user agency. |
| **04 · Application** | `WorkspaceShowcaseSection` (`#workspace`), `AcademySection` (`#academy`), `DeviceShowcaseSection` (`#devices`) | Splits gently into **2 asymmetric architectural pathways**: an editorial track skimming behind `AI Workspace` prompt coaching, then threading calmly behind `Academy` tier progression (`progress-bar` horizon) and framing `DeviceShowcase` edges cleanly without flooding inner mockups. | Moderate pathway density (~32–44) | Subtle mid-contrast (`0.22–0.42` Dark / `0.12–0.22` Light) | Steady directional flow synchronized softly with scroll progress; switching Academy tiers (`01`–`05`) or Workspace tabs creates a micro-drift shift along the track. |
| **05 · Experimentation** | `PlaygroundSection` (`#playground`) | Particles organize into **2–3 small orbiting comparison eddies** framing the `Original Prompt` vs `Improved Prompt` & `Variations` cards—subtle visual feedback representing hypothesis comparison without overlapping monospace prompt copy. | Clustered localized pockets (~28–36) | Crisp focal sparkle (`0.30–0.55` Dark / `0.16–0.28` Light) | Pointer-reactive field (`@media (hover: hover)`): gentle laminar bend when hovering between variants or clicking `Save Prompt`. |
| **06 · Clarity** | `PricingSection` (`#pricing`) | Flow narrows to a **single restrained translucent hairline** along the far background margins (`edge fade >= 85%`), dropping particle turbulence and glow almost to zero behind `Free Explorer` and `AI Plus` pricing/quota boxes. | Ultra-sparse whispers (~8–12 max) | **Ultra-low opacity (`0.06–0.10` Dark / `0.04–0.07` Light)** | Slow, whisper-quiet vertical drift. **Strict readability rule:** zero bright particles behind tabular features or plan CTAs. |
| **07 · Continuation** | `FinalCtaSection` (`#get-started`) → `SiteFooter` | Stream gently expands into a calm horizontal horizon wave beneath `"Build better with AI. Become better at AI."` and **fades organically to `0.0` opacity** before the upper border of `SiteFooter`. | Gradual taper to zero (~18 → 0) | Soft fade (`0.36 → 0.0`) | Graceful deceleration into still obsidian/ivory calm. `SiteFooter` remains completely clear. |

---

## 3. Scroll Interaction Mechanics (`motion/react`)

All scroll synchronization derives strictly from `motion/react` (`15.0.2`):

```ts
const { scrollY, scrollYProgress } = useScroll();
const scrollVelocity = useVelocity(scrollY);
const smoothVelocity = useSpring(scrollVelocity, {
  stiffness: 180,
  damping: 32,
  mass: 0.4,
});
```

- **Zero Re-Render Loop:** Inside the `requestAnimationFrame` callback, the Canvas engine reads `scrollY.get()`, `scrollYProgress.get()`, and `smoothVelocity.get()` imperatively—**no `setState` on scroll**.
- **Scroll Speed Modulation:** Current drift speed adds a clamped velocity bias (`clamp(Math.abs(v) * 0.0012, 0, 1.35)`) so scrolling downward gently accelerates the river's forward momentum, while stopping settles smoothly back into serene laminar motion via `useSpring`.
- **Landmark Mapping (`ResizeObserver`):** Each section mounts `data-river-stage="hero" | "distribution" | "convergence" | "application" | "experimentation" | "clarity" | "continuation"`. A `ResizeObserver` on `document.body` updates world-space anchor coordinates `[yStart, yMid, yEnd]` whenever viewport width or accordion/tab heights change.
- **No Scroll-Jacking:** Browser native wheel, trackpad momentum, scrollbar dragging, keyboard `Space`/`PageDown`, and `#hash` smooth scrolling remain 100% untouched.

---

## 4. Pointer Interaction Mechanics

- **Eligibility:** Enabled strictly on fine-pointer non-touch devices (`window.matchMedia("(hover: hover) and (pointer: fine)").matches`) and when `prefers-reduced-motion: reduce` is **false**.
- **Physical Behaviour (Damped Repulsion / Laminar Wake):**
  - Pointer coordinates smoothly lerp (`alpha = 0.08`) to prevent jitter.
  - Inside interactive zones (`Hero`, `How NEXORA Works`, `Adaptive Intelligence`, `Playground`), particles within `R = 135px` experience a gentle tangential streamline deflection (`max displacement <= 14px`)—like fingers trailing across calm water—rather than chaotic explosion or jitter.
  - Inside `Pricing` (`#pricing`) and `SiteFooter`, pointer field strength multiplies by `0.0` so reading plans/legal text never triggers distracting movement.
- **Event Hygiene:** Single passive `pointermove` listener on `window` + `pointerleave` reset; never intercepts clicks (`pointer-events-none` on canvas).

---

## 5. Responsive Adaptation Rules

| Viewport Band | Geometry & Layout Adaptation | Motion & Pointer Treatment |
|---|---|---|
| **Desktop Wide (`1440px`, `1280px`)** | Full multi-branch bezier corridor (`1 -> 4 -> 1 -> 2 -> 1`); widest lateral amplitude (`±44%` content span). | Full scroll velocity coupling + fine pointer laminar wake. |
| **Compact Desktop (`1024px`)** | Tighter branch lateral spread (`±38%`) matching `lg:grid-cols-4` gap compression. | Full scroll sync; DPR capped at `1.5`. |
| **Tablet (`768px`)** | `#how-it-works` stacks into `2×2` (`md:grid-cols-2`), so Distribution section maps into **2 paired vertical channels** (left col `01/03`, right col `02/04`) instead of 4 squeezed ribbons! | Reduced particle count (`~55%`), pointer wake disabled if `pointer: coarse`. |
| **Mobile (`430px`, `390px`, `360px`)** | Collapses cleanly to a **single calm vertical current line** hugging the background center/edge axis matching mobile timeline connectors. | Lightweight particle count (`<= 32` rendered), no pointer wake, zero blur glow stamps exceeding `18px`, ultra-low GPU budget (`DPR = 1`). |

---

## 6. Accessibility & Dual-Theme Expression

- **Obsidian (Dark `#0B0D0C`):** Chartreuse core sparks (`#C7F36B`) blended cleanly with deeper muted moss (`#4B6824`) soft trails so highlights catch Liquid Glass bottom rims without neon glare.
- **Ivory (Light `#F6F7F3`):** Never inverts raw hexes; uses restrained olive-chartreuse strokes (`#526B2D`) and warm ivory specular mist (`#FFFFFF` / `#ECEFE8`) at ~45–60% lower contrast so Dark typography (`#171B17`) remains effortlessly readable.
- **Reduced Motion (`prefers-reduced-motion: reduce`):**  
  Suspends the `rAF` loop completely on mount and paints **one deterministic static ribbon composition** matching the current theme, keeping zero animation, zero scroll-velocity acceleration, and zero cursor displacement.
