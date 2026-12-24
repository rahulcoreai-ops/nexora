# Phase 6 — Experimental Lab Decision Report (Checkpoint G)

**Target:** `/river-experiments/phase-3` (`src/app/river-experiments/phase-3/page.tsx`, `src/components/river/experiments/phase-3/*`)

## Decision: Option B — Retain Hidden From Public Navigation

1. **Why Retain:**
   - Provides the dedicated `?experiment=mobile-dpr&dpr=1|1.25` harness needed for future physical Android/iOS validation.
   - Already covered by unit tests (`river-experiments-phase3.test.tsx`) and E2E isolation tests (`river-experiments.spec.ts`).
   - Completely isolated from `/` and `/prompt-library`, not linked in `NavigationMenu` or `SiteFooter`, and adds zero bytes to the main landing page bundle.
2. **No Destructive Deletion:** Retained intact pending explicit user approval for future archival.
