# Phase 11 Rollback and Risk Report

## Scope of Modified & Added Files
- **Preloader (`preloader-eng`)**:
  - `src/components/river/preloader-controller.ts` (NEW)
  - `src/components/river/nexora-preloader.tsx`
  - `src/components/river/river-renderer.tsx`
  - `src/components/river/river-provider.tsx`
  - `src/components/providers/nexora-providers.tsx`
  - `src/tests/preloader.test.tsx` (NEW)
- **Globe-First & Reversible Morph (`scroll-morph-eng`)**:
  - `src/components/river/river-loading-controller.ts`
  - `src/components/river/river-motion-controller.ts`
  - `src/components/river/r3f/river-canvas-3d.tsx`
  - `src/tests/river-globe-morph.test.tsx`
- **E2E (`verifier`)**:
  - `e2e/landing.spec.ts`

## Identified Risks & Mitigations
1. **Software WebGL (`--use-angle=swiftshader` on macOS)**:
   - Observed risk: Headed Chromium with forced `--use-angle=swiftshader` on macOS stalled WebGL at `INITIALIZING` (`62%`) beyond `12s`.
   - Mitigation: `PreloaderSessionController.armDefensiveTimeout` (`4500ms`) prevents indefinite preloader lockup in production; native GPU headed Chromium completed all `9/9` scenarios cleanly.
2. **Legacy Phase 3.4 Timer Auto-Morph Assertions**:
   - Observed risk: 2 legacy assertions in `src/tests/river-globe-morph.test.tsx` expected `GLOBE_ACTIVE` to auto-morph to `RIVER_ACTIVE` at `scrollY: 0` on a timer.
   - Mitigation: Updated `src/tests/river-globe-morph.test.tsx` and `e2e/landing.spec.ts` to assert Phase 11 Globe-first and scroll-driven reversible behavior.
3. **Pre-existing Lint Warnings**:
   - `3` pre-existing `no-location-assign-relative-destination` warnings remain in `navigation-menu.tsx` and `prompt-library-app.tsx` (`0` errors).
