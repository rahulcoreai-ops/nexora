# Phase 9 — Performance & LCP Report

## 1. Hydration & DOM Footprint Control
- Initial expansion (`1350 / 950 / 850` with `<g>` wrappers) added ~3,200+ nested SVG nodes and slowed parallel headless SwiftShader workers.
- Refactored `river-fallback.tsx` to `1050 / 720 / 600` points rendered via `renderSvgGlobeDots()` as a flat `<circle>` list (eliminating `<g>` wrappers).
- Observed desktop SVG `<circle>` count: `1095` (`628` on mobile).
- The SVG bootstrap overlay is unmounted (`bootstrapDismissed = true`) `420ms` after WebGL's second visible frame, leaving zero ongoing SVG paint/compositor cost during `GLOBE_ACTIVE`, `MORPHING_TO_RIVER`, and `RIVER_ACTIVE`.

## 2. Mobile DPR & Architecture Preservation
- Verified `mobile-390` (`deviceScaleFactor: 2`) renders WebGL `<canvas>` at `canvasW: 390` (`innerW: 390`), preserving `maxDpr = 1`.
- Single persistent WebGL `<Canvas>` and `THREE.Points` architecture preserved.
