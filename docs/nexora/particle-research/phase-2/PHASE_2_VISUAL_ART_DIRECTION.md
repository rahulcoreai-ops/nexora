# Phase 2 — Unified Visual Art Direction: Particle Globe + River of Intelligence

**Identity:** Obsidian (`#090D0B` / `#0B0D0C`), Ivory (`#F5F6F0` / `#F6F7F3`), Muted Chartreuse (`#C7F36B`), Deep Olive (`#526B2D`).  
**Tone:** Premium, cinematic, organic, fluid, precise, minimal, technically sophisticated.

---

## 1. Core Art Direction Principles

1. **Content-First Restraint:** The particle field frames and guides editorial attention; it never competes with typography, interactive workspaces, or pricing tables.
2. **Continuous Single-Body Identity:** The SSR SVG Globe, WebGL Particle Globe, swirling Morph, and 7-stage River of Intelligence must read as **one continuous intelligent medium** (`THREE.Points` + `128×4` LUT).
3. **Calm, Purposeful Luminance:** Avoid neon blooms, purple/blue shifts, chaotic starfields, or dense spiderweb meshes. Maintain `AdditiveBlending` in Dark mode (`#c7f36b` / `#fbfff0` / `#98c24a`) and `NormalBlending` in Light mode (`#526b2d` / `#263511` / `#6e8747`).

---

## 2. Before / After Visual Direction

| Dimension | Current (Phase 1 Baseline) | Target (Phase 2 Art Direction) |
|---|---|---|
| **Particle Globe Interaction** | Pointer tilts/rotates sphere (`±0.24 rad` yaw, `±0.11 rad` pitch) + `+0.16` global glow boost; no localized displacement. | **Combined Wake Interaction:** Subtle spherical cursor repulsion + tangential fluid swirl + smooth spring-like recovery, preserving the 23° equatorial condensation. |
| **Mid-Page River Flow** | Continuous 4-branch LUT flow, but `Playground` & `AI Workspace` strands read slightly vertical/uniform. | **Organic Curl Streamlines:** Multi-frequency lateral curl modulation + layer-specific phase offsets (`Core` vs `Secondary` vs `Foreground`) for silk-like lateral curvature. |
| **Section Restraint** | `Pricing` (`0.08` opacity) & `Footer` (`horizonT` + `footerFade`) already well-calibrated. | Preserved untouched (`CLARITY_MAX_OPACITY_MULTIPLIER = 0.1`). |
| **Mobile Sharpness** | `2,850` particles (`medium`), `maxDpr = 1`. | Evaluated against `1.25` DPR budget with strict `<= 16.6ms` frame pacing before any change. |

---

## 3. Explicit Exclusions

- No second `<canvas>` or competing particle library (`tsParticles`, `OGL`, `GSAP`).
- No `O(N²)` full-screen neural constellation lines.
- No changes to Hero layout, Workspace, Academy, Playground, Pricing, Footer, or FloatingChatbot.
