# NEXORA Phase 15 — Rollback and Restore Guide

## 1. Design Principle
Phase 15 intentionally unmounted `RiverProvider` and `RiverRenderer` at the page entry points and simplified `NexoraProviders` without deleting `src/components/river/**` or uninstalling `three` / `@react-three/fiber`.

## 2. How to Restore the Preloader & River Background Later
1. **`src/app/page.tsx` and `src/app/prompt-library/page.tsx`:**
   - Re-import `RiverProvider` from `@/components/river/river-provider` and `RiverRenderer` from `@/components/river/river-renderer`.
   - Wrap the page content in `<RiverProvider>` and render `<RiverRenderer />` alongside the page sections.
2. **`src/components/providers/nexora-providers.tsx`:**
   - Restore `const [isPreloaderActive, setIsPreloaderActive] = useState(true);` (or session-aware initial state) and pass `inert={isPreloaderActive ? true : undefined}` and `aria-hidden={isPreloaderActive ? true : undefined}` to `[data-nexora-app-shell]` and `[data-nexora-chatbot-shell]` while `isPreloaderActive` is true.
3. **Tests (`src/tests/preloader.test.tsx`, `e2e/landing.spec.ts`, `e2e/river-experiments.spec.ts`):**
   - Restore or re-enable the preloader and River lifecycle assertions as appropriate for the target phase.
4. **Verify:** Run `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e -- --workers=1`.
