# 13. Regression Test Report

All verification suites ran after the final code edit:

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| Lint | `npm run lint` | **PASS** | 0 errors (3 pre-existing warnings in `navigation-menu.tsx` and `prompt-library-app.tsx`) |
| Typecheck | `npm run typecheck` | **PASS** | 0 errors |
| Unit & Component Tests | `npm test` | **PASS** | 10 test files passed (10), 88 tests passed (88) |
| Production Build | `npm run build` | **PASS** | Next.js 16.5.1 Turbopack, 24/24 static pages |
| Playwright E2E | `npm run test:e2e -- --workers=1` | **PASS** | 30 passed (30) |
| 9-Viewport × Dark/Light QA | `qa_genui.mjs` | **PASS** | 18/18 runs (`overflow: false`, `errors: []`, `genUiVerified: true` on desktop & mobile) |
