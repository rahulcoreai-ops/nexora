# NEXORA Phase 2 — Demo Data & Honesty Report

## Frontend-Only Simulation Boundaries
- All Customer Portal views read from `useDemoUser()` (`src/lib/demo/demo-user-context.tsx`) backed by `src/data/demo/demo-dataset.json` and local browser state.
- Simulated capabilities are explicitly labeled in the UI:
  - `FRONTEND DEMO MODE` badge in `CustomerPortalShell`
  - `Demo Preview` in `PortalPlayground` and `PortalSubscription`
  - `Demo Evaluation` in `PortalPracticeLab`
  - `Demo Data` & `Demo Ledger` in `PortalUsageCredits`
  - `Demo Progress` & `Demo Preview · Non-monetary` in `PortalAchievements`
- Zero live AI provider calls, payment gateways, or backend mutations are invoked.
