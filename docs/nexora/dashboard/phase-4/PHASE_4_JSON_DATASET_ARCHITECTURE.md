# PHASE 4 — JSON DATASET ARCHITECTURE

## 1. Single Source of Truth
Replaced the legacy `src/lib/dashboard/mock-data/` directory with one centralized, versioned JSON dataset at `src/data/demo/demo-dataset.json` (`version: "1.0.0"`, `generatedAt: "2026-12-24T14:00:00.000Z"`).

## 2. Schema & Relational Ownership
Top-level keys in `src/data/demo/demo-dataset.json`:
- `version`, `generatedAt`
- `demoUsers` (`5` fictional Customer personas, zero admin roles, zero passwords)
- `conversations` (`36` records keyed by `id` and `userId`)
- `messages` (`72` records keyed by `id`, `conversationId`, and `userId`)
- `usage` (`5` per-user records with `monthlyAllowance`, `averageDailyUsage`, `dailyHistory`, `modelDistribution`)
- `projects` (`16` records keyed by `userId` and linked `conversationIds`)
- `learning` (`5` per-user learning summaries and enrolled `courses`)
- `achievements` (`16` records keyed by `userId`)
- `notifications` (`14` records keyed by `userId`)
- `preferences` (`5` per-user preference records)
- `subscriptions` (`5` per-user subscription records)

## 3. Legacy Cleanup
- Removed `src/lib/dashboard/mock-data/` completely.
- Verified zero remaining imports of `mock-data` across `src/`.
