# Phase 3 — Rollback and Risk Report

- **Non-Breaking Default**: `aiMode` defaults to `"demo"` so existing demo workflows and tests continue operating identically; `Live AI` is opt-in via the header toggle.
- **Rollback**: Removing `src/app/api/ai/`, `src/lib/ai/`, and the `aiMode` branch in `DashboardWorkspaceApp` restores pure Demo Mode with zero schema or data migrations.
