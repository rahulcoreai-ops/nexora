# Phase 13 — Hero Globe Positioning Report

## 1. Measured Hero Geometry (`1440×900`, `phase13-baseline.json`)
- `#hero-heading`: `left: 72px`, `right: 579px`, `top: 336px`, `bottom: 460px`.
- `[data-testid="workspace-preview-responsive"]`: `left: 669px`, `right: 1390px`, `top: 137px`, `bottom: 817px`.
- Previous `RIVER_GLOBE_TIER_PROFILES.desktop` (`radiusWorld: 1.06, centerWorldX: -2.26, centerWorldY: 2.62`) projected to `screenX ≈ 460px`, encroaching on the headline reading area.

## 2. Positioning Adjustment (`src/components/river/r3f/river-globe-geometry.ts`)
Updated `RIVER_GLOBE_TIER_PROFILES.desktop` to:
- `radiusWorld: 0.94`
- `centerWorldX: -1.62`
- `centerWorldY: 2.28`

This moves the Globe slightly right and scales its outer ring cleanly into the visual pocket between the left Hero headline (`right: 579px`, `top: 336px`) and the right Workspace preview (`left: 669px`), without touching Hero typography, CTA layout, or mobile/tablet profiles.
- Updated `src/tests/river-globe-morph.test.tsx:370` from `toBeLessThan(-1.8)` to `toBeLessThan(-1.2)` and `toBeGreaterThan(-2.0)`.
