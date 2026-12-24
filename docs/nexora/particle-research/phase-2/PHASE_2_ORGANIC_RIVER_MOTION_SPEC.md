# Phase 2 — Organic River Motion Specification

**Current Gap:** In wide mid-sections (`Playground` `p1-playground.png` and `AI Workspace` `p1-workspace.png`), `waveA` and `waveB` (`river-shaders.ts:227-250`) produce relatively uniform vertical lanes.

---

## 1. Evaluation of Organic Flow Techniques

1. **Multi-Frequency Wave Modulation:** Blend a low-frequency macro meander (`sin(evalYNorm * 11.0 + uTime * 0.28 + strandPhi)`) with existing `waveA`/`waveB` so the stream curves across section widths rather than oscillating tightly around vertical lines.
2. **Curl-Inspired Procedural Motion:** Use a lightweight 2D divergence-free-style offset (`vec2(cos(p.y + t), -sin(p.x - t))`) in GLSL—costs ~6 ALU ops/vertex, zero texture fetches, and breaks mechanical sine regularity.
3. **Layer-Specific Phase Offsets:** Give `Secondary` (`layer 1`) and `Foreground` (`layer 2`) slightly slower/broader phase drifts (`0.72×` and `1.15×`) relative to `Core` (`layer 0`), enhancing 3D parallax separation.
4. **Section-Aware Curvature:** Modulate curl amplitude by `expW` (`Playground`) and `appW` (`Workspace/Academy`) from `rowWeights` in the existing `128×4` LUT (`river-shaders.ts:183`), keeping `Pricing` (`clarity`) strictly untouched (`opacityMultiplier: 0.08`, `pointerInfluence: 0.0`).

---

## 2. Continuity & Theme Guarantees

- **Zero Particle Resets:** All modulation operates on continuous `evalYNorm = fract(aYNorm + uFlowOffset * aSpeed)` without per-section spawning or culling jumps.
- **Dark & Light Readability:** Lateral curl amplitude is bounded (`<= 0.14` normalized width) so strands never obscure headline contrast or `Pricing` cards.
- **Performance Budget:** `< 0.1 ms` GPU vertex overhead; `0` JS changes in `stepFrame()`.
