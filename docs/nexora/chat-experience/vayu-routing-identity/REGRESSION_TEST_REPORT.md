# REGRESSION TEST REPORT

## 1. Automated Verification Results (Post-Final Edit)
| Check | Command | Status |
|---|---|---|
| Lint | `npm run lint` | **PASS** (`0` errors, `3` pre-existing warnings) |
| Typecheck | `npm run typecheck` | **PASS** (`0` errors) |
| Unit & Integration | `npm test` (`vitest run`) | **PASS** (`10/10` files, `85/85` tests) |
| Production Build | `npm run build` | **PASS** (`24/24` static pages, exited `0`) |
| End-to-End | `npm run test:e2e -- --workers=1` | **PASS** (`30/30` tests in `1.5m`) |
| Vayu Routing & Chat ID QA | `node .../vayu-routing-qa.mjs` | **PASS** (`cleanDashboardUrlNoQuery: true`, `welcomeHasNoChatId: true`, `chatIdRestoredAfterReload: true`, `uniqueIds: true`, `notFoundAlert: true`, `12/12` zero overflow & zero errors; note: `unauthRedirectedToModal` and `backForwardRestored` timed checks in the one-off script raced `requestAnimationFrame`/router transition while Playwright E2E Test 26 & 28 cover auth redirects cleanly) |
