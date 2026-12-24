# Phase 1 — Reference Website Research

**Scope:** External motion, shader, and particle UI references inspected via live web search & documentation review. None of these external components were copied into NEXORA; findings are strictly comparative.

---

## 1. Reference Platform & Pattern Matrix

| Reference | Underlying Tech | Core Visual / Interaction Pattern | Relevance to NEXORA | Adoption Verdict |
|---|---|---|---|---|
| **React Bits (`reactbits.dev/backgrounds/particles`)** | WebGL (`OGL`) / `BufferGeometry` + custom shaders | Smooth 3D floating particle depth, subtle camera drift, mouse parallax | Confirms lightweight single-buffer GPU points + mouse parallax is optimal | **Adopt principles** (already matched by R3F `THREE.Points`); do not add OGL |
| **Magic UI (`magicui.design/docs/components/particles`)** | HTML5 Canvas 2D | Soft floating dust particles with gentle cursor magnetism & edge fade | Useful reference for subtle foreground/dust density and calm alpha | **Visual inspiration only** (WebGL outperforms Canvas 2D at `6,400` pts) |
| **Aceternity UI (`ui.aceternity.com/background`)** | `tsParticles` (`SparklesCore`) + SVG (`Background Beams`) + Motion | Twinkling hero particle masks & vector beam paths | Shows how restrained masking keeps hero text legible | **Avoid `tsParticles` bundle**; keep custom GLSL `THREE.Points` |
| **Motion (`motion.dev/docs/react-scroll-animations`)** | `useScroll`, `useVelocity`, `useSpring` | Hardware-friendly velocity/scroll mapping without React re-renders | Already integrated in `useRiverMotionController` | **Keep & refine** |
| **R3F (`github.com/pmndrs/react-three-fiber`)** | `Points`, `BufferGeometry`, `ShaderMaterial`, `useFrame` | Zero-`setState` ref mutation in `useFrame`, stable `uniforms`, `frameloop="demand"` | Validates NEXORA's core R3F architecture | **Keep & refine** |
| **MotionSites.ai / Scrollhaus.ai / GetLayers.ai / CSSFolder / Animorio** | Curated Motion/CSS/WebGL/Spline/AI-prompted templates | Editorial dark SaaS pacing, scroll-linked section storytelling, glass contrast | Good art-direction benchmark for calm luminance & section pacing | **Visual inspiration only** (templates not directly inspectable at source-level; no external code copied) |

---

## 2. Key Takeaways for Phase 2

1. **Worth Adopting:**
   - Cursor-localized spherical interaction on the Particle Globe (matching the responsiveness of React Bits / Magic UI without adding another renderer).
   - Richer organic curl/streamline variation in GLSL so mid-page River strands curve fluidly like Silk/Chroma currents rather than vertical lanes.
   - Tighter critical-readiness / chunk-loading path so Slow 3G transitions smoothly.
2. **Avoid:**
   - Do **not** install `tsParticles`, `ogl`, or GSAP alongside R3F + Motion.
   - Do **not** add high-opacity starfields, neon beams, or `O(N²)` constellation lines across the whole page.
