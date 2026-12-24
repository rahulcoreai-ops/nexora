# NEXORA Phase 18 — Academy Card Stack Integration

## 1. Shared Data & Reusable `variant="compact"` Architecture
- Exported `ACADEMY_DECK_CARDS` from `src/config/site.ts` (derived directly from `ACADEMY_TIERS` `01`–`05` + `06 Prompt Library`), serving as the single source of truth for both `AcademySection` and `AcademyMegaMenu`.
- Extended `AcademyCardStack` (`src/components/marketing/academy-card-stack.tsx`) with `variant?: "default" | "compact"`:
  - Compact container: `h-[132px] max-w-[300px]`
  - Compact cards: `h-[104px] w-[78px] rounded-[13px] p-2`
  - `COMPACT_POSES`: 6 graduated depth slots (`x: -92` to `+88`, `scale: 1.0 → 0.61`, `opacity: 1.0 → 0.46`, `zIndex: 60 → 10`) fitting cleanly inside Column 1 of `AcademyMegaMenu` without clipping or overflow.
- Replaced the previous graduation-cap box in `AcademyMegaMenu` Column 1 with `<AcademyCardStack variant="compact" ... />` plus a subtle `3200ms` auto-rotation (paused on hover and when `prefersReducedMotion` is enabled).

## 2. Curriculum & Route Integrity
- `01 Beginner` through `05 Master` and `06 Prompt Library` (`/prompt-library`) all appear in the compact stack.
- Clicking `06 Prompt Library` navigates directly to `/prompt-library` and closes the mega menu cleanly.
