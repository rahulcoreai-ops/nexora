# NEXORA Preloader Architecture

## Component & Controller Boundaries
Phase 11 separates preloader session orchestration, overlay presentation, and application-shell inertness across five files:

| File | Role | Key Symbols |
| :--- | :--- | :--- |
| `src/components/river/preloader-controller.ts` | Single-source-of-truth loading session controller | `PreloaderSessionController`, `computeMonotonicProgress`, `isSessionActive`, `bindCallback`, `dispose`, `isPreloaderReadyToReveal`, `armDefensiveTimeout` |
| `src/components/river/nexora-preloader.tsx` | `z-[90]` portal/fixed overlay presentation | `NexoraPreloader` |
| `src/components/river/river-renderer.tsx` | Wires controller to R3F reveal and 380ms fade-out | `RiverRenderer`, `LoadedCanvas3D`, `PRELOADER_REVEAL_TRANSITION_MS`, `PRELOADER_MAX_WAIT_MS` |
| `src/components/river/river-provider.tsx` | Context for intro completion and overlay state | `RiverProvider`, `PreloaderOverlayContext`, `markIntroCompleted`, `preloaderActive` |
| `src/components/providers/nexora-providers.tsx` | Applies `inert` to app & chatbot shells during preload | `NexoraProviders`, `[data-nexora-app-shell]`, `[data-nexora-chatbot-shell]` |

## Z-Index Layering
- `NexoraPreloader`: `fixed inset-0 z-[90]` (`src/components/river/nexora-preloader.tsx:65`)
- `ThemeToggle` overlay: `pointer-events-none z-[9999]` (`src/components/theme/theme-toggle.tsx:202`)
- `FloatingChatbot` (`ChatbotLauncher` at `src/components/chatbot/chatbot-launcher.tsx:16`, `ChatbotPanel` at `src/components/chatbot/chatbot-panel.tsx:83`): `fixed z-50`
- `WorkspaceSearchDialog` (`src/components/layout/workspace-search-dialog.tsx:268`): `z-50`
- `NavigationMenu` (`src/components/layout/navigation-menu.tsx:195`): `z-40`
- `<main>` (`src/app/page.tsx:21`): `z-10`
- `RiverCanvas3D` (`src/components/river/r3f/river-canvas-3d.tsx:184`): `z-0`

## StrictMode & Session Safety
`PreloaderSessionController` assigns a unique `sessionId`, rejects stale async callbacks via `isSessionActive` / `bindCallback`, and cleans up cleanly on StrictMode unmount via `dispose()`.
